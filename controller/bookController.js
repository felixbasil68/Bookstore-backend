const books = require("../models/bookModel");
const stripe = require('stripe')('sk_test_51T5fuwQdSWk7aUu6hjlhwtaKqUyywH1yJsYq73mMtr07LYqDKcFwY19qKQCXjbE9c4GFi4CzW9MHW4njSDfHw9bf00nKII11gV');

// add book
exports.addBookController = async (req, res) => {
    console.log("Inside Add book Controller");

    // console.log(req.body);
    // console.log(req.files);

    const { title, author, noofpages, imageURL, price, discountPrice,
        abstract, publisher, language, isbn, category } = req.body

    console.log(title, author, noofpages, imageURL, price, discountPrice,
        abstract, publisher, language, isbn, category);


    /**** */
    const uploadImages = req.files
    console.log(uploadImages);

    var uploadImg = []

    req.files.map(item => uploadImg.push(item.filename))

    console.log(uploadImg);

    const userMail = req.payload

    try {
        console.log("try logic")
        const existingBook = await books.findOne({ title, userMail })
        console.log(existingBook);

        if (existingBook) {

            res.status(401).json("You have already added this book!!!")

        }
        else {

            const newBook = new books({

                title,
                author,
                noofpages,
                imageURL,
                price,
                discountPrice,
                abstract,
                publisher,
                language,
                isbn,
                category,
                uploadImages: uploadImg,
                userMail

            })

            await newBook.save()

            res.status(200).json(newBook)

        }

    }
    catch (error) {

        res.status(500).json(error)

    }

}

//get home books
exports.getHomeBooksController = async (req, res) => {
    console.log("inside get home books controller");
    try {
        const homeBooks = await books.find().sort({ _id: -1 }).limit(4)
        res.status(200).json(homeBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}

//get all book for logged user
exports.getAllBooksController = async (req, res) => {
    console.log("inside All Book s controller");
    const searchKey = req.query.search
    console.log(req.query.search);

    try {
        const allBooks = await books.find({ title: { $regex: searchKey, $options: "i" } })
        res.status(200).json(allBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}


// get all user added books
exports.getAllUserAddedBooksController = async (req, res) => {
    console.log(`Inside Get All user added Books Controller....`);
    const userMail = req.payload
    try {
        const allUserBooks = await books.find({ userMail })
        res.status(200).json(allUserBooks)
    } catch (error) {
        res.status(500).json(error)
    }
}

// remove user added books
exports.removeUserAddedBook = async (req, res) => {
    console.log(`inside romove user added book`);
    console.log(req.params);
    const { id } = req.params

    try {
        const removebook = await books.findByIdAndDelete({ _id: id })
        res.status(200).json(`book deleted`)

    } catch (error) {
        res.status(500).json(error)

    }
}

// get user brought book
exports.getUserBoughtBook = async (req, res) => {
    console.log("inside the user book");

    const userMail = req.payload
    try {
        const userBoughtBook = await books.find({ boughtBy: userMail })
        res.status(200).json(userBoughtBook)
    } catch (error) {
        res.status(500).json(error)
    }
}

// view Book
exports.viewBookController = async (req, res) => {
    console.log('Inside view book controller');
    const { id } = req.params
    try {
        const bookDetails = await books.findById({ _id: id })
        res.status(200).json(bookDetails)
    } catch (error) {
        res.status(500).json(error)
    }
}

// --------------admin----------

exports.approveBookController = async (req, res) => {
    console.log(`inside approve book controlller`);
    const { id } = req.params
    try {
        const updateBook = await books.findByIdAndUpdate({ _id: id }, {
            status: "approved"
        }, { new: true })
        res.status(200).json(updateBook)
    } catch (error) {
        res.status(500).json(error)
    }

}

// payment-userside

exports.makePaymentontroller = async (req, res) => {
    console.log(`inside make payment controller`);

    const { title, author, noofpages, imageURL, price, discountPrice,
        abstract, publisher, language, isbn, category, userMail } = req.body
    const email = req.payload


    const session = await stripe.checkout.sessions.create({
        payment_method_types:["cards"],
        success_url: 'http://localhost:5173/payment-success',
        cancel_url:'http://localhost:5173/payment-error',
        line_items: [
            {
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: title,
                        description: `${author} | ${publisher}`,
                        images: uploadImages,
                        metadata: {
                            title, author, noofpages, imageURL, price, discountPrice,
                            abstract, publisher, language, isbn, category, userMail,status:"Sold",broughtBy:email
                        }
                    },
                    unit_amount:Math.round(discountPrice*100)
                },
                quantity:1
            },
        ],
        mode: 'payment',
    });



}