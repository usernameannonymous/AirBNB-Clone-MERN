if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
    console.log(process.env.SECRET);
}

const mongoose = require("mongoose");
const express = require("express");
const Listing = require("./models/listing.js");
const Reviews = require("./models/reviews.js");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const path = require("path");
const ejsMate = require("ejs-mate");
const { listingSchema,reviewSchema } = require('./schema.js');
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/reviews.js");
const userRouter = require("./routes/user.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js"); 
const MongoStore = require("connect-mongo");

const app = express();

const store = MongoStore.create({
                    mongoUrl: process.env.ATLASDB_URL,
                    crypto:{
                        secret:process.env.SECRET,
                    },
                    touchAfter: 24*3600
              });

store.on("error",()=>{
    console.log("ERROR in MONGO SESSION STORE",err);
});

const sessionOptions = {
                        store,
                        secret:process.env.SECRET,
                        resave:false, 
                        saveUninitialized:true,
                        cookie:{
                            expires: Date.now() + 7 * 24 * 60 *60 * 1000, // time in miliseconds
                            maxAge: 7 * 24 * 60 *60 * 1000,   
                            httpOnly: true                         
                        }
                       };
                       
app.use(session(sessionOptions));
app.use(flash());
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

// Passport strategy

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Passport strategy ends

app.use((req,res,next)=>{
    res.locals.success = req.flash("Success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
})

const port = 8080;
// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dburl = process.env.ATLASDB_URL;

main()
    .then(() => console.log("Connection Successful"))
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect(dburl);
}

// Root url

// app.get("/", (req, res) => {
//     console.log(`root is working`);
//     res.send(`root is working`);
// });

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);

// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email:"user1@example.com",
//         username: "user1"
//     });

//     let registerUser = await User.register(fakeUser,"password1");
//     res.send(registerUser);
// });

// Any route

app.all(/(.*)/, (req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});

// Error Handling

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { message });
});

app.listen(port, () => {
    console.log(`App listening at port ${port}`);
});