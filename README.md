# WanderLust

A full-stack travel & vacation rental listing web application built with Node.js, Express, MongoDB Atlas, and EJS (MVC architecture).

## Live Demo

- **Live App (Render):** [https://wanderlust-1-cjxw.onrender.com](https://wanderlust-1-cjxw.onrender.com)

## Features

- **Listings CRUD**: Create, view, edit, and delete property listings with client-side Bootstrap validation and server-side Joi validation.
- **Image Upload**: Upload listing images directly to **Cloudinary** (`multer` + `multer-storage-cloudinary`) or provide an image URL, with an automatic resized preview on the edit page.
- **Interactive Maps & Geocoding**: Forward geocoding using `@mapbox/mapbox-sdk` stores GeoJSON coordinates (`Point`) in MongoDB, rendered with **Mapbox GL JS** markers and popups on each listing page.
- **Authentication & Authorization**: User signup, login, and logout using `passport` & `passport-local-mongoose`, with owner/author checks (`isLoggedIn`, `isOwner`, `isReviewAuthor`) so only creators can edit or delete their listings and reviews.
- **Reviews & Star Ratings**: Authenticated users can submit 1–5 star ratings (`Starability` CSS) and comments, and delete their own reviews.
- **Category Filters, Search & Tax Toggle**: Filter listings by 11 Font Awesome categories (`Trending`, `Rooms`, `Iconic Cities`, `Mountains`, `Castles`, `Amazing Pools`, `Camping`, `Farms`, `Arctic`, `Domes`, `Boats`), search by title/location/country, and toggle `+18% GST` tax display.
- **Persistent Sessions & Flash Messages**: Express sessions persisted in MongoDB via `connect-mongo` with dismissible `connect-flash` alerts.

## Tech Stack

- **Backend**: Node.js, Express 5, Mongoose
- **Templating & Styling**: EJS, `ejs-mate`, Bootstrap 5, Font Awesome, Starability CSS
- **Database & Sessions**: MongoDB Atlas, `express-session`, `connect-mongo`
- **Auth & Validation**: Passport (`passport-local`, `passport-local-mongoose`), Joi
- **Media & Maps**: Cloudinary, Multer, Mapbox GL JS & `@mapbox/mapbox-sdk`

## Project Structure

```text
WanderLust/
├── controllers/      # Route handlers (listing.js)
├── init/             # Sample seed data & DB initializer (data.js, index.js)
├── models/           # Mongoose schemas (listing.js, review.js, user.js)
├── public/           # Static CSS, client-side JS & map.js
├── routes/           # Express routers (listing.js, review.js, user.js)
├── utils/            # ExpressError, wrapAsync, validateSchema
├── views/            # EJS templates & layouts
├── app.js            # Express app entry point
├── cloudConfig.js    # Cloudinary & Multer storage config
├── middleware.js     # Auth & ownership middleware
└── schema.js         # Joi validation schemas
```
