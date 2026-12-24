const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const DEFAULT_COORDS = [77.209, 28.6139];

async function geocodeLocation(location, country) {
  const query = [location, country].filter(Boolean).join(", ");
  if (!query) return null;
  try {
    const response = await geocodingClient
      .forwardGeocode({ query, limit: 1 })
      .send();
    return response.body.features[0]?.geometry || null;
  } catch (err) {
    console.log("Geocoding error:", err.message);
    return null;
  }
}

function needsGeocoding(listing) {
  const coords = listing.geometry && listing.geometry.coordinates;
  if (!coords || coords.length < 2) return true;
  const isDefaultDelhi =
    coords[0] === DEFAULT_COORDS[0] && coords[1] === DEFAULT_COORDS[1];
  const mentionsDelhi = /delhi/i.test(listing.location || "");
  return isDefaultDelhi && !mentionsDelhi;
}

module.exports.index = async (req, res) => {
  const { category = "", q = "" } = req.query;
  const filter = {};
  if (category.trim()) {
    filter.category = category.trim();
  }
  const trimmedQ = q.trim();
  if (trimmedQ) {
    const safeRegex = new RegExp(
      trimmedQ.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [
      { title: safeRegex },
      { location: safeRegex },
      { country: safeRegex },
      { category: safeRegex },
    ];
  }
  const allListings = await Listing.find(filter);
  res.render("listings/index.ejs", {
    allListings,
    selectedCategory: category.trim(),
    searchQuery: trimmedQ,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  if (needsGeocoding(listing)) {
    const geo = await geocodeLocation(listing.location, listing.country);
    if (geo) {
      listing.geometry = geo;
      await listing.save();
    }
  }
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  if (req.file && req.file.path) {
    let url = req.file.path;
    let filename = req.file.filename;
    newListing.image = { url, filename };
  }
  const geo = await geocodeLocation(
    req.body.listing.location,
    req.body.listing.country
  );
  newListing.geometry = geo || {
    type: "Point",
    coordinates: DEFAULT_COORDS,
  };
  let savedListing = await newListing.save();
  console.log(savedListing);
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250");
  res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { runValidators: true, new: true }
  );
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  if (req.body.listing.location) {
    const geo = await geocodeLocation(
      req.body.listing.location,
      req.body.listing.country || listing.country
    );
    if (geo) {
      listing.geometry = geo;
      await listing.save();
    }
  }
  if (typeof req.file !== "undefined" && req.file.path) {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }
  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  if (!deletedListing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }
  console.log(deletedListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
