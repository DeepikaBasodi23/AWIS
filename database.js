const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/awisDB")
.then(() => console.log("✅ Database connected"))
.catch(err => console.log(err));

module.exports = mongoose;