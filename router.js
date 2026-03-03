const express = require("express")
const { registerController, loginController, updateUserProfileController, updateAdminProfileController, getAllUsersController, googleLoginController } = require("./controller/userController")
const jwtMiddleware = require("./middlewares/jwtMiddleware")
const { addBookController, getHomeBooksController, getAllUserAddedBooksController, removeUserAddedBook, getUserBoughtBook, getAllBooksController, approveBookController, viewBookController } = require("./controller/bookController")
const multerConfig = require("./middlewares/imageMulterMiddleware")
const adminjwtMiddleware = require("./middlewares/AdminJWTMiddleware")
const router = express.Router()

//register
router.post("/register", registerController)
//login
router.post("/login", loginController)

// google-login
router.post("/google-login", googleLoginController)


//add Book
router.post("/add-book",jwtMiddleware,multerConfig.array("uploadImages",3), addBookController)

//get home books
router.get("/home-books",getHomeBooksController)

//get all books
router.get("/all-books", jwtMiddleware, getAllBooksController)

//get all user added book
router.get("/user-books", jwtMiddleware, getAllUserAddedBooksController)

// delete Book
router.delete("/remove-book/:id", jwtMiddleware, removeUserAddedBook)

// get user brought Book
router.get("/user-boughtbook", jwtMiddleware, getUserBoughtBook)

// view Book
router.get("/view-book/:id", jwtMiddleware, viewBookController)

// user profile Update
router.put("/update-profile", jwtMiddleware,multerConfig.single("profileImage"),updateUserProfileController)


// ...........Admin............

// all book- admin
router.get("/admin-allbook", adminjwtMiddleware, getAllBooksController)

// update book status

router.put("/admin-update/:id", adminjwtMiddleware, approveBookController)

// update Admin profile
router.put("/admin-updateprofile", adminjwtMiddleware,multerConfig.single("profileImage"), updateAdminProfileController)

// get all users
router.get("/admin-allusers", adminjwtMiddleware, getAllUsersController)


module.exports = router

