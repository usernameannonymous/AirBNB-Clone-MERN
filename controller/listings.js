const Listing = require("../models/listing.js");

// Index Route

module.exports.index = async (req, res) => {
    let allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
}

// New Route

 module.exports.renderNewForm = (req, res) => {
    console.log(req.user);
    res.render("listings/new.ejs");
}

// Show Route

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listings = await Listing.findById(id)
                           .populate({
                                        path:"reviews",
                                        populate: {
                                            path: "author",
                                        },
                                    })
                           .populate("owner");

    if(!listings){        
        req.flash("error","Listing does not exists!");
        return res.redirect(`/listings`);
    }
    res.render("listings/show.ejs", { listings });
}

// Create Route

module.exports.createListing = async (req, res, next) => {
    // if(!req.body.listing){
    //     throw new ExpressError(400,"Send valid data for listing")
    // }  

    // let listing = req.body.listing;

    // if(!newListing.title){
    //     throw new ExpressError(400,"Title is missing")
    // }

    // if(!newListing.description){
    //     throw new ExpressError(400,"Description is missing")
    // }

    // if(!newListing.price){
    //     throw new ExpressError(400,"Price is missing")
    // }

    console.log(req.file);
    let url = req.file.path;
    let filename = req.file.filename;
    console.log(url,filename);
    const newListing = new Listing(req.body.listing); 
    newListing.owner = req.user._id;
    newListing.image = {url,filename};
    await newListing.save();
    req.flash("Success","New Listing Created!");
    res.redirect("/listings");
}

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    console.log(listing);
    if(!listing){        
        req.flash("error","Listing does not exists!");
        return res.redirect(`/listings`);
    }
    
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/h_300,w_250");
    res.render("listings/edit.ejs", { listing , originalImageUrl});
}

module.exports.updateListing = async (req, res) => {
    // if (!req.body.listing) {
    //     throw new ExpressError(400, "Send valid data for listing")
    // }
    let { id } = req.params; 
    let listing = req.body.listing;
    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url,filename};
    }  
    await Listing.findByIdAndUpdate(id, listing);
    req.flash("Success","Listing Updated!");
    res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("Success","Listing Deleted!");
    res.redirect("/listings");
}