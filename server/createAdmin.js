const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");
const Student = require("./models/Student");
const Teacher = require("./models/Teacher");
const Notice = require("./models/Notice");
const Class = require("./models/Class");
const Fee = require("./models/Fee");
const Result = require("./models/Result");
const Salary = require("./models/Salary");

dotenv.config();

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    // Create Admin
    const hashed = await bcrypt.hash("admin123", 10);
    const admin = await User.findOneAndUpdate(
      { email: "admin@school.com" },
      { name: "Admin", password: hashed, role: "Admin" },
      { upsert: true, new: true }
    );
    console.log("Admin user checked/created");

    // Initialize Notice
    await Notice.findOneAndUpdate(
      { title: "Welcome" },
      { text: "Welcome to the School Management System", audience: "All" },
      { upsert: true }
    );
    console.log("Initial notice created");

    // Initialize Class
    const class1 = await Class.findOneAndUpdate(
      { name: "Grade 10-A" },
      {},
      { upsert: true, new: true }
    );
    console.log("Initial class created");

    // Seed Teachers
    const teacherData = [
      { name: "Prof. Sarah Connor", email: "sarah@school.com", role: "Teacher" },
      { name: "Dr. Alan Grant", email: "alan@school.com", role: "Teacher" },
      { name: "Prof. Charles Xavier", email: "charles@school.com", role: "Teacher" },
      { name: "Ms. Minerva McGonagall", email: "minerva@school.com", role: "Teacher" }
    ];

    const teacherIds = [];
    for (const t of teacherData) {
      const hashed = await bcrypt.hash("password123", 10);
      const user = await User.findOneAndUpdate(
        { email: t.email },
        { name: t.name, password: hashed, role: t.role },
        { upsert: true, new: true }
      );

      await Teacher.findOneAndUpdate(
        { email: t.email },
        { name: t.name, email: t.email, qualification: "Senior Faculty", userId: user._id },
        { upsert: true }
      );
    }
    console.log("Teachers seeded");

    // Seed Classes
    const classData = ["Grade 10-A", "Grade 11-B", "Grade 12-C", "Grade 9-A"];
    for (const cName of classData) {
      await Class.findOneAndUpdate({ name: cName }, {}, { upsert: true });
    }
    console.log("Classes seeded");

    // Seed Students
    const studentData = [
      { name: "Alice Brown", email: "alice@school.com", role: "Student", className: "Grade 10-A", roll: "101" },
      { name: "Bob Wilson", email: "bob@school.com", role: "Student", className: "Grade 10-A", roll: "102" },
      { name: "Charlie Day", email: "charlie@school.com", role: "Student", className: "Grade 11-B", roll: "201" },
      { name: "Diana Prince", email: "diana@school.com", role: "Student", className: "Grade 12-C", roll: "301" }
    ];

    for (const s of studentData) {
      const hashed = await bcrypt.hash("password123", 10);
      const user = await User.findOneAndUpdate(
        { email: s.email },
        { name: s.name, password: hashed, role: s.role },
        { upsert: true, new: true }
      );

      await Student.findOneAndUpdate(
        { userId: user._id },
        {
          name: s.name,
          email: s.email,
          className: s.className,
          rollNo: s.roll,
          gender: Math.random() > 0.5 ? "Male" : "Female",
          bloodGroup: "O+",
          address: "123 School Lane, City Center",
          admissionDate: new Date(),
          dob: "2010-05-15",
          parent: {
            name: s.name.split(' ')[0] + " Senior",
            phone: "9876543210",
            email: "parent_" + s.email,
            occupation: "Professional"
          },
          emergencyContact: "1122334455"
        },
        { upsert: true }
      );
    }
    console.log("Students seeded");

    // Seed Notices
    const noticeData = [
      { title: "Annual Sports Day", text: "Get ready for the annual sports meet on Friday!", audience: "All" },
      { title: "Staff Meeting", text: "Faculty meeting in Room 4B at 3 PM today.", audience: "Teacher" },
      { title: "Exam Schedule Out", text: "Final term exams start from March 1st. Check results portal.", audience: "Student" }
    ];

    for (const n of noticeData) {
      await Notice.findOneAndUpdate({ title: n.title }, n, { upsert: true });
    }
    console.log("Notices seeded");

    // Seed Fees
    const students = await Student.find();
    for (const student of students) {
      await Fee.findOneAndUpdate(
        { student: student._id },
        { amount: 500, dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), status: Math.random() > 0.5 ? "Paid" : "Pending" },
        { upsert: true }
      );
    }
    console.log("Fees seeded");

    // Create Tester Account (Super User)
    const testerHashed = await bcrypt.hash("12345678", 10);
    const tester = await User.findOneAndUpdate(
      { email: "tester@gmail.com" },
      { name: "Tester SuperUser", password: testerHashed, role: "Admin" }, // Default to Admin for full access
      { upsert: true, new: true }
    );

    // Link Tester to Student Profile
    await Student.findOneAndUpdate(
      { userId: tester._id },
      {
        name: "Tester Student",
        email: "tester@gmail.com",
        className: "Grade 10-A",
        rollNo: "TEST-001",
        gender: "Male",
        bloodGroup: "A+",
        address: "System Test Lab 01",
        admissionDate: new Date(),
        dob: "2000-01-01",
        parent: {
          name: "Tester Parent",
          phone: "0000000000",
          email: "tester_parent@gmail.com",
          occupation: "Universal Tester"
        },
        emergencyContact: "9999999999"
      },
      { upsert: true }
    );

    // Link Tester to Teacher Profile
    await Teacher.findOneAndUpdate(
      { email: "tester@gmail.com" },
      { name: "Tester Teacher", email: "tester@gmail.com", qualification: "Universal Tester", classAssigned: ["Grade 10-A"] },
      { upsert: true }
    );
    // Seed Results
    for (const student of students) {
      const subjects = ["Mathematics", "Science", "History", "English"];
      for (const subject of subjects) {
        await Result.findOneAndUpdate(
          { student: student._id, subject: subject },
          {
            marks: Math.floor(Math.random() * 40) + 60,
            totalMarks: 100,
            grade: "A"
          },
          { upsert: true }
        );
      }
    }
    console.log("Academic Results seeded");

    // Seed Salaries
    const teachers = await User.find({ role: "Teacher" });
    for (const t of teachers) {
      await Salary.findOneAndUpdate(
        { teacher: t._id, month: "January", year: "2024" },
        { amount: 45000, status: Math.random() > 0.3 ? "Paid" : "Pending", paymentDate: new Date() },
        { upsert: true }
      );
    }
    console.log("Payroll seeded");

    console.log("Super Tester account created/updated");

    console.log("Database initialization and seeding complete");
    process.exit();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
