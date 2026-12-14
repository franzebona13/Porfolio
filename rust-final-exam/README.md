# Student Information Management System

A menu-driven console program written in Rust for managing basic student records.

## Features
- Add a student (Name, Student ID, Course)
- Display all student records
- Search for a student by Student ID
- Exit the program

## Input rules
- Name and Course cannot be empty.
- Student ID must be exactly 8 digits (example: `59834060`).
- Duplicate Student IDs are not allowed.

Records are stored in memory only, so they are cleared when the program closes.

## Requirements
- Rust and Cargo (https://rustup.rs)

## How to run
```bash
git clone <your-repository-link>
cd rust-final-exam
cargo run
```

## Project structure
- `Cargo.toml` - project settings
- `src/main.rs` - program source code
