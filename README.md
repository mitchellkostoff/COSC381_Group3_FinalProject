# COSC381_Group3_FinalProject

Group 3: Brady Downey, Mitchell Kostoff, Moe Shrime, Corbin Webber
Eastern Michigan University: COSC 381

Find the web app here: https://mitchellkostoff.github.io/COSC381_Group3_FinalProject/

Demo accounts: The Student, Professor and Admin buttons on the sign-in screen fill in the first three rows below.
Role        Username     Password        Name and classes
Student     student      student123      Jordan Lee: CS 101, ENG 210, MATH 150
Professor   professor    professor123    Dr. Maya Chen: teaches CS 101
Admin       admin        admin123        Site Admin
Student     student2     student123      Priya Shah: CS 101, ENG 210
Student     student3     student123      Marcus Webb: ENG 210, MATH 150
Professor   brooks       professor123    Prof. Elliot Brooks: teaches ENG 210
Professor   patel        professor123    Dr. Nina Patel: teaches MATH 150

User Manual from the Project Report:

--1.1 Introduction--
Signing In:
Enter a username and password, then select “Sign in”. Usernames are not case sensitive. Check “Keep me signed in on this device” to stay signed in after closing the browser; otherwise the session ends when the tab closes.

Creating an Account:
Select the “Create account” tab and enter a full name, a username (3 or more letters, numbers, dots, dashes or underscores), and a password of at least 8 characters, typed twice. New accounts are always students. An admin adds professors and other admins.

Signing Out:
Select “Sign out” at the top right.

Landing Page:
The left sidebar lists the pages you can open, the top bar shows where you are, and the content area shows the page. Professors see a “Professor / Student” preview switch in the top bar, and admins see “Admin / Professor / Student”.


--1.2 Student Overview--
Student Dashboard:
Four counters (enrolled classes, assignments still to do, submitted work, overall average), the top three items from the Smart to-do list, the next four assignments to do, and your class cards. 

Viewing Classes:
Select a class card to open its page. Its page has 4 tabs: Overview (latest two announcements and next three assignments), Assignments, Announcements and Grades for that class. Select “← All classes” to return.

Viewing Assignments and Submitting Work:
1. Open the “Assignments” tab. Filter by class or by status (To do, Submitted, Graded).
2. Select “View / submit” on an assignment. The dialog shows the instructions, due date and any files from the professor.
3. Select “Submit work”. Add an optional note, attach one or more files, and select “Submit work” again.
4. The status changes to Submitted. To change your answer, open the assignment and select “Replace submission”. Replacing a graded submission removes its grade until the professor grades the new one.
5. When the professor grades it, the status becomes Graded and the dialog shows the score out of 100.

Viewing Grades:
The top shows each class's average of released grades. The gradebook table lists each graded assignment with its class, score out of 100 and the professor's feedback.

Smart To-do List:
Your unfinished work is ranked by what needs attention first. Each card shows the rank, title, class, how many days remain (or overdue), the assignment type and its share of the grade, the points, a High / Medium / Low priority label and a score out of 100. This score is listed below the priority level. Select “Open” to submit the assignment.

Peer Reviewing:
Under “To review”, each card shows a classmate's submission. Choose a rating from 1 to 5, write comments (both required), and select “Submit review”; you can update it later. Under “Feedback on your work”, reviews of your own work appear without the reviewer's name.


--1.3 Professor Overview--
Professor Dashboard:
Shows counters for your classes, assignments and submissions that still need grading, a “My students” table, and “Recent submissions”. Each submission card shows the student, assignment, class, date and files. To grade, enter a score from 0 to 100 , add optional feedback, and select “Post grade”. Once a grade is posted, the button changes to “Update grade” should you need to correct it later.

Posting an Assignment:
In the Assignments tab, select “+ New assignment”. Choose the class, then enter a title, instructions, a due date, a type and the points (1 to 1000), and attach files if needed. Select “Save and publish”. The type sets the weight used for students' Smart to-do ranking: Exam 35%, Project 25%, Quiz 15%, Lab 15%, Homework 10%.

Managing/Grading an Assignment:
In the Assignments tab, each row shows how many submissions it has. “Manage” opens that class's Assignments tab. Grading itself happens in the Professor workspace.

Posting an Announcement:
In the Announcements tab, select “+ Post announcement”, choose the class, enter a title and message, and select Save and publish.

Viewing the Class Roster:
Open a class in the My classes tab and select the Roster tab in the class card to see its professors and students. Only admins can change this.

Managing Peer Reviews:
In the Peer review tab, pick an assignment, choose 1, 2 or 3 reviews per student, and select Assign reviewers. Reviewers are picked at random from enrolled students who submitted. A table below lists every review with its reviewer, author, status and rating. Assigning again replaces reviews that are not finished and keeps completed ones. At least two enrolled students must have submitted.

Student Preview Tab:
Switch to “Student preview” in the top bar to see what students see. A banner reminds you that submissions and review forms are turned off.


--1.4 Admin Overview--
Admin Dashboard (The Enrollment Tab):
“+ Create class” asks for a course code, name, professors, an optional room and optional students. Hold Ctrl (or ⌘) to pick several people. Select “Save and publish”.
In the Classes table, “Manage people” opens the class's Roster tab, where you assign a professor or enroll a student from a drop-down and select Remove to take someone out. “Delete” removes the class, its assignments, announcements and reviews for everyone, after a confirmation.
The Professors and Students tables list each individual’s classes. “Edit classes” opens a pop up with check boxes to edit which classes that individual belongs to. Select “Save classes” to apply.

The Users Tab:
“+ Add user” asks for a full name, username, temporary password (8 or more characters) and role. The table lets you change a user's role from a drop-down or Remove them after a confirmation. Changing a role or removing a user also takes them off every class roster. You cannot change or remove your own account.

Professor and Student View:
Use the top-bar switch to work as a Professor (all classes visible, so you can post assignments for any class) or to preview the Student view.
