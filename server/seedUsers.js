const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { registerUser } = require("./utils/userHelpers");
const User = require("./models/User");

dotenv.config({ path: "./server/.env" });

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/school_management");
        console.log("MongoDB Connected");

        const users = [
            {
                name: "Admin",
                email: "admin@gmail.com",
                password: "admin123",
                role: "Admin",
                phone: "0000000000"
            },
            {
                name: "Teacher",
                email: "teacher@gmail.com",
                password: "teacher123",
                role: "Teacher",
                phone: "1234567890",
                subject: "Mathematics",
                experience: "5 Years",
                education: "M.Sc B.Ed",
                age: 30
            },
            {
                name: "Student",
                email: "student@gmail.com",
                password: "student123",
                role: "Student",
                phone: "9876543210",
                class: "10th Grade",
                course: "Science", // Just in case
                parentName: "Parent User",
                parentPhone: "1122334455",
                dob: "2008-01-01",
                caste: "General",
                branch: "N/A"
            },
            // Parent will be created last to link to student
            {
                name: "Parent",
                email: "parent@gmail.com",
                password: "parent123",
                role: "Parent",
                phone: "1122334455",
                occupation: "Engineer",
                address: "123 Main St",
                childIdentifier: "student@gmail.com" // Link to the student created above
            }
        ];

        for (const u of users) {
            const existing = await User.findOne({ email: u.email });
            if (existing) {
                console.log(`User ${u.role} (${u.email}) already exists.`);
                continue;
            }

            console.log(`Creating ${u.role}...`);
            // password hashing is handled inside registerUser
            await registerUser(u);
            console.log(`Created ${u.role} Successfully.`);
        }

        console.log("Seeding Complete.");
        process.exit(0);

    } catch (err) {
        console.error("Seeding Error:", err);
        process.exit(1);
    }
};

seedUsers();
