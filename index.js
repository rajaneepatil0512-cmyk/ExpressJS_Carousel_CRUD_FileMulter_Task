const express = require("express");
const app = express();

const HOST = "127.0.0.1";
const PORT = 3000;

// var url=require('url')

// middlewares
app.use(express.static("public/"));

app.use(express.json());

// To handle POST method data
app.use(express.urlencoded({ extended: true }));

// db connection config
const connection = require("./config/db");

// model config
const carouselSchema = require("./model/carouselSchema");

// multer config
const multer = require("multer");
const { isObjectIdOrHexString } = require("mongoose");

// Returns a StorageEngine implementation configured to store files on the local file system.
const storage = multer.diskStorage({
  destination: "public/users/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "_" + file.originalname);
  },
});

const upload = multer({ storage: storage });

// app.get("/", (req, res) => {
//   //res.render("home.ejs")
//    res.send("Home Page");
// });

app.get("/home", async (req, res) => {
  try {
    const sliders = await carouselSchema.find();

    res.render("home.ejs",{sliders}); // passing data to EJS
  } catch (err) {
    console.log(err);
  }
});

// form handling [insert code]
app.post("/saveform", upload.single("sliderImage"), async (req, res) => {
  try {
    // normal data
    // res.send(req.body)

    // file data
    // res.send(req.file)

    const { sliderTitle, sliderCaption } = req.body;
    //  const sliderImage=req.file.filename;

    const sliderImage = req.file ? req.file.filename : "";

    const result = new carouselSchema({
      sliderTitle,
      sliderCaption,
      sliderImage,
    });
    await result.save();

    // return res.send("<h1>Profile Created Successfully...</h1>")
   // return res.redirect("/viewsliders");
    return res.send(`<script>
        alert("Slider Added Successfully..")
        window.location.href='/viewsliders' 
        </script>`)
  } catch (err) {
    console.log("Internal Server Error" + err);
    //return res.send("<h1>Internal Server Error...Failed to create</h1>")
    return res.redirect("/viewsliders");
  }
});

app.get("/addslider", (req, res) => {
  res.render("addslider.ejs");
});

// app.get('/editslider',(req,res)=>{
//     res.send("edit Slider")
// })

// Read Operation
app.get("/viewsliders", async (req, res) => {
  try {
    const result = await carouselSchema.find();

    //  res.send(result)
    const obj = { data: result };

    res.render("viewsliders.ejs", obj);
  } catch (err) {}
});

// delete
app.get("/delete/:id", async (req, res) => {
  try {
    const id = req.params.id;
    await carouselSchema.findByIdAndDelete(id);

    res.redirect('/viewsliders')
  } catch (err) {
    console.log("Internal Server Error " + err);
  }
});

// edit

app.get('/edit/:id',async(req,res)=>{
  try{

    const id=req.params.id;

    // res.send("Edit Page"+id)
    const result=await carouselSchema.findById(id)
    // res.send(result)

    const obj={data:result}

    res.render('editslider.ejs',obj)

  }catch(err)
  {

  }
})

// edit

app.post('/updateform/:id',upload.single('sliderImage'),async(req,res)=>{
  try{

    // id
   let id=req.params.id
  // res.send(id)

  // req.body
  // res.send(req.body)

  // file
  // res.send(req.file)

  const{sliderTitle,sliderCaption}=req.body

  if(!sliderTitle || !sliderCaption)
  {
    return res.send("All Fields Are required")
  }

  const updatedData={
    sliderTitle:sliderTitle,
    sliderCaption:sliderCaption
  }

  // file validation

  if(req.file)
  {
    if(req.file.filename)
    {
      updatedData.sliderImage=req.file.filename
    }
  }
  
  await carouselSchema.findByIdAndUpdate(id,updatedData)
  res.redirect('/viewsliders')
  
  }catch(err)
  {
    console.log("Internal Server Error")
    res.send("Internal Server Error")
    console.log(err)
  }
})



app.listen(PORT, HOST, () => {
  console.log(`Server is running up on http://${HOST}:${PORT}`);
});
