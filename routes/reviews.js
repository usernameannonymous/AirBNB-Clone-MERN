const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");
const Reviews = require("../models/reviews.js");
const Listing = require("../models/listing.js");
const { listingSchema,reviewSchema } = require('../schema.js');
const express = require("express");
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js");
const router = express.Router({mergeParams:true});
const reviewController = require("../controller/reviews.js");

// const validateReview = (req, res, next) => {
//     let result = reviewSchema.validate(req.body);
//     console.log(result);
//     if (result.error) {
//         throw new ExpressError(400, result.error);
//     } else {
//         next();
//     }
// }

/*
    Reviews with listings
*/

// Reviews Route

router.post("/",isLoggedIn,validateReview, wrapAsync(reviewController.createReview));

// Delete Rouute

router.post("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview));

module.exports = router;