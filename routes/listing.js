const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema,reviewSchema } = require('../schema.js');
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const express = require("express");
const { isLoggedIn,isOwner,validateListing} = require("../middleware.js");
const {storage} = require("../cloudConfig.js"); 
const router = express.Router();

// Upload files
const multer  = require('multer');
// const upload = multer({ dest: 'uploads/' });
const upload = multer({ storage });

const listingController = require("../controller/listings.js");

// const validateListing = (req, res, next) => {
//     let result = listingSchema.validate(req.body);
//     console.log(result);
//     if (result.error) {
//         throw new ExpressError(400, result.error);
//     } else {
//         next();
//     }
// }

// Index Route & Create Route

router.route("/")
      .get(wrapAsync(listingController.index))
      .post(isLoggedIn,validateListing,upload.single('listing[image]'),wrapAsync(listingController.createListing));
      // .post(upload.single('listing[image]'), function (req, res) {
      //       res.send(req.file);
      // });
      
// New Route

router.get("/new", isLoggedIn, listingController.renderNewForm);

// Show Route & Update Route

router.route("/:id")
     .get(wrapAsync(listingController.showListing))
     .post(
            isLoggedIn,
            isOwner,
            upload.single('listing[image]'),
            validateListing,
            wrapAsync(listingController.updateListing)
      );

// Index Route

// router.get("/", wrapAsync(listingController.index));

// Create Route

// router.post("/", isLoggedIn,validateListing, wrapAsync(listingController.createListing));

// Edit Route

router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));

// Update Route

// router.post("/:id", isLoggedIn,isOwner,validateListing,wrapAsync(listingController.updateListing));

// Show Route

// router.get("/:id", wrapAsync(listingController.showListing));

// Delete Route

router.post("/:id/delete",isLoggedIn,isOwner, wrapAsync(listingController.destroyListing));

module.exports = router;