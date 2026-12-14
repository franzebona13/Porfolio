// Student Information Management System
// Records are kept in memory and are cleared when the program closes.

use std::io::{self, Write};

// A Student groups the three pieces of information for one record.
struct Student {
    name: String,
    id: String, // text, because an ID is a label and is never used in math
    course: String,
}

// Number of digits in a valid Student ID, e.g. 59834060
const ID_LENGTH: usize = 8;

fn main() {
    // A vector is a list that can grow as students are added.
    let mut students: Vec<Student> = Vec::new();

    // Keep showing the menu until the user chooses to exit.
    loop {
        show_menu();

        match read_input("Enter your choice (1-4): ").as_str() {
            "1" => add_student(&mut students),
            "2" => display_students(&students),
            "3" => search_student(&students),
            "4" => {
                println!("\nThank you for using the system. Goodbye!");
                break;
            }
            _ => println!("\nInvalid choice. Please enter 1, 2, 3, or 4."),
        }
    }
}

// Prints the main menu.
fn show_menu() {
    println!("\n==========================================");
    println!("  STUDENT INFORMATION MANAGEMENT SYSTEM");
    println!("==========================================");
    println!("  1. Add Student");
    println!("  2. Display All Students");
    println!("  3. Search Student by ID");
    println!("  4. Exit");
    println!("==========================================");
}

// Shows a message, then returns what the user typed without extra spaces.
fn read_input(prompt: &str) -> String {
    print!("{}", prompt);
    io::stdout().flush().expect("Failed to show the prompt");

    let mut input = String::new();
    let bytes_read = io::stdin()
        .read_line(&mut input)
        .expect("Failed to read input");

    // 0 bytes means the input was closed (Control + D), so stop safely.
    if bytes_read == 0 {
        println!("\nInput closed. Goodbye!");
        std::process::exit(0);
    }

    input.trim().to_string()
}

// Asks again until the user types something.
fn read_required(prompt: &str) -> String {
    loop {
        let input = read_input(prompt);

        if input.is_empty() {
            println!("This field cannot be empty.");
        } else {
            return input;
        }
    }
}

// Asks again until the ID has exactly 8 digits.
fn read_student_id() -> String {
    loop {
        let id = read_input("Enter Student ID (8 digits): ");

        if id.len() == ID_LENGTH && id.chars().all(|c| c.is_ascii_digit()) {
            return id;
        }

        println!("Invalid ID. It must be exactly 8 digits, e.g. 59834060.");
    }
}

// Looks for a student with a matching ID.
// Returns Some(student) if found, or None if not found.
fn find_student<'a>(students: &'a [Student], id: &str) -> Option<&'a Student> {
    students.iter().find(|student| student.id == id)
}

// Prints the details of one student.
fn print_student(student: &Student) {
    println!("Name       : {}", student.name);
    println!("Student ID : {}", student.id);
    println!("Course     : {}", student.course);
}

// Option 1: add a new record.
fn add_student(students: &mut Vec<Student>) {
    println!("\n--- Add Student ---");

    let name = read_required("Enter Name: ");
    let id = read_student_id();

    // Two students must not share the same ID.
    if find_student(students, &id).is_some() {
        println!("\nA student with ID {} already exists. Record not added.", id);
        return;
    }

    let course = read_required("Enter Course: ");

    students.push(Student { name, id, course });
    println!("\nStudent added successfully!");
}

// Option 2: show every record.
fn display_students(students: &[Student]) {
    println!("\n--- All Student Records ---");

    if students.is_empty() {
        println!("No student records yet.");
        return;
    }

    for (index, student) in students.iter().enumerate() {
        println!("\nRecord #{}", index + 1);
        print_student(student);
    }

    println!("\nTotal students: {}", students.len());
}

// Option 3: find one record using the Student ID.
fn search_student(students: &[Student]) {
    println!("\n--- Search Student ---");

    if students.is_empty() {
        println!("No student records yet.");
        return;
    }

    let id = read_student_id();

    match find_student(students, &id) {
        Some(student) => {
            println!("\nStudent found:");
            print_student(student);
        }
        None => println!("\nNo student found with ID {}.", id),
    }
}
