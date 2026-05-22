const express = require("express");
const morgan = require("morgan");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const app = express()

app.use(express.json());
app.use(morgan('dev'));

const port = process.env.PORT;
const dbUrl = process.env.MONGODB_URL;

const connectDB = async () => {
    try {
        await mongoose.connect(dbUrl);
        console.log("Conneted to mongoDD");
        
    } catch (error) {
        console.error("Error connectng to MongoDb", error);
        process.exit(1);
    }
}

const profileSchema = new mongoose.Schema({
    fullName: { 
    type: String, 
    required: true, 
    trim: true // Removes accidental spaces at start/end
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true // Automatically converts "User@Email.com" to "user@email.com"
  },

  phoneNumber: {
    type: String,
    required: true
  },

  skillCategory: String,
  gender: { 
    type: String, 
    enum: ['Male', 'Female', 'Other'] // Rejects any other string
  },

 address: String,

  isVerified: { 
    type: Boolean, 
    default: false 
  }
});

const Profile = mongoose.model("Profile", profileSchema);

app.post("/create-profile", async ( req,res ) => {
    const { fullName, email, phoneNumber, skillCategory, gender, address, isVerified } = req.body;
    try {
        if (!fullName || !email || !phoneNumber)
            return res.status(400).json({ message: " These fields are required"});

        const newProfile = new Profile({
            fullName,
            email,
            phoneNumber,
            skillCategory,
            gender,
            address,
            isVerified
        });
        await newProfile.save();
        return res.status(201).json({ message: "New profile added sucessfully", profile: newProfile});
        
    } catch (error) {
        console.error("Error adding profile", error );
        return res.status(500).json({ message: "Internal server error"});
        
    }
});

app.get("/profiles", async (req, res )=> {
    try {
        const profiles = await Profile.find();
        return res.status(200).json({ profiles });
    } catch (error) {
        console.error("Error fetching profiles: ", error );
        return res.status(500).json({ message: "Internal server error"});
        
    }
});

app.get("/profiles/:id", async (req, res)=> {
    const { id } = req.params;
    try {
        const profile = await Profile.findById(id);
        if (!profile) {
            return res.status(404).json({ message: "Profile Not found"});
        }
        return res.status(200).json({ profile });

        
    } catch (error) {
        console.error("Error fetching profile", error);
        return res.status(500).json({ message: "Internal server error"});
        
    }
});

app.get("/find-profiles-by-skills", async (req, res)=> {
    const { skill } = req.query;
    try {
        const profiles = await Profile.find({ skillCategory: { $regex: skill, $options: "i"}});
        return res.status(200).json({ profiles});
    } catch (error) {
        console.error("Error fetching skillCategory", error);
        return res.status(500).json("Internal server error");
    }

});

app.patch("/update-profile/:id", async (req, res) => {
    const { id } = req.params;
    const { fullName, email, phoneNumber, skillCategory, gender, address, isVerified } = req.body;
    try {
        const updatedProfile = await Profile.findByIdAndUpdate(id, { fullName,email,phoneNumber,skillCategory,gender,address,isVerified},
            {new: true }
        );
        return res.status(200).json({ message: "Profile Updated sucessfully", profile: updatedProfile});

    } catch (error) {
        console.error("Error updating profile", error);
        return res.status(500).json({ message: "Internal server error"})
        
    }


});

app.delete("/delete-profle/:id", async (req, res) => {
    const { id } = req.params;
    try {
        await Profile.findByIdAndDelete(id);
        return res.status(200).json({ message: "Profile deleted successfully"});
    } catch (error) {
        console.error("Error deleting profile", error);
        return res.status(500).json({ message: "Internal server error"})
        
    }
}
)

app.listen(port, () => {
    connectDB()
    console.log(`Server is running on ${port}`)
});



