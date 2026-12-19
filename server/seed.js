import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Quiz from './models/Quiz.js';

dotenv.config();

const shouldResetSeededUsers = process.env.RESET_SEEDED_USERS === 'true';

const seed = async () => {
  await connectDB();

  const usersToSeed = [
    {
      name: process.env.ADMIN_NAME || 'Platform Director',
      email: (process.env.ADMIN_EMAIL || 'director@quizify.app').toLowerCase().trim(),
      password: process.env.ADMIN_PASSWORD || 'QuizifyAdmin#2026',
      role: 'admin',
      isActive: true
    },
    {
      name: process.env.HOST_NAME || 'Dr. Maya Lin',
      email: (process.env.HOST_EMAIL || 'maya@quizify.app').toLowerCase().trim(),
      password: process.env.HOST_PASSWORD || 'QuizifyHost#2026',
      role: 'host',
      isActive: true
    },
    {
      name: process.env.STUDENT_NAME || 'Rohan Verma',
      email: (process.env.STUDENT_EMAIL || 'rohan@quizify.app').toLowerCase().trim(),
      password: process.env.STUDENT_PASSWORD || 'QuizifyLearner#2026',
      role: 'student',
      isActive: true
    }
  ];

  const seededUsers = {};

  for (const userData of usersToSeed) {
    let user = await User.findOne({ email: userData.email });
    if (!user) {
      user = await User.create(userData);
      console.log(`Created ${user.role}: ${user.email}`);
    } else if (shouldResetSeededUsers) {
      user.name = userData.name;
      user.password = userData.password;
      user.role = userData.role;
      user.isActive = true;
      await user.save();
      console.log(`Updated ${user.role}: ${user.email}`);
    } else {
      console.log(`Existing ${user.role}: ${user.email}`);
    }
    seededUsers[user.role] = user;
  }

  const hostUser = seededUsers.host;

  const sampleQuizzes = [
    {
      title: 'Modern Product & UX Foundations',
      description: 'Assess core principles of visual hierarchy, accessibility, micro-interactions, and responsive design systems.',
      subject: 'Design Systems',
      category: 'Product UX',
      difficulty: 'Easy',
      createdBy: hostUser._id,
      isPublished: true,
      questions: [
        {
          questionText: 'What is the minimum WCAG AA contrast ratio required for normal body text?',
          options: ['2.5:1', '3.0:1', '4.5:1', '7.0:1'],
          correctOptionIndex: 2,
          marks: 2,
          difficulty: 'Easy'
        },
        {
          questionText: 'Which CSS layout module is best suited for two-dimensional rows and columns simultaneously?',
          options: ['Flexbox', 'CSS Grid', 'Float', 'Inline-block'],
          correctOptionIndex: 1,
          marks: 2,
          difficulty: 'Easy'
        },
        {
          questionText: 'What is the main purpose of semantic HTML elements like <main>, <nav>, and <article>?',
          options: [
            'To load pages faster over HTTP/2',
            'To improve accessibility, screen-reader navigation, and document structure',
            'To replace CSS stylesheets completely',
            'To enable JavaScript strict mode'
          ],
          correctOptionIndex: 1,
          marks: 2,
          difficulty: 'Easy'
        },
        {
          questionText: 'Why do design systems rely on design tokens (colors, spacing, radii)?',
          options: [
            'To hide source CSS from browsers',
            'To maintain visual consistency and simplify theme updates across products',
            'To disable responsive breakpoints',
            'To force inline styles on every element'
          ],
          correctOptionIndex: 1,
          marks: 2,
          difficulty: 'Medium'
        }
      ]
    },
    {
      title: 'Full-Stack JavaScript & Node Essentials',
      description: 'Challenge your understanding of async patterns, REST APIs, JWT sessions, and Express middleware pipelines.',
      subject: 'Web Engineering',
      category: 'MERN Stack',
      difficulty: 'Medium',
      createdBy: hostUser._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which HTTP status code indicates a resource was successfully created?',
          options: ['200 OK', '201 Created', '204 No Content', '304 Not Modified'],
          correctOptionIndex: 1,
          marks: 2,
          difficulty: 'Easy'
        },
        {
          questionText: 'What does calling next(error) inside an Express middleware function do?',
          options: [
            'Restarts the Node.js server',
            'Skips directly to error-handling middleware',
            'Sends an empty 200 JSON response',
            'Retries the previous database query'
          ],
          correctOptionIndex: 1,
          marks: 3,
          difficulty: 'Medium'
        },
        {
          questionText: 'Which Promise combinator waits for all promises to settle regardless of fulfillment or rejection?',
          options: ['Promise.all()', 'Promise.race()', 'Promise.any()', 'Promise.allSettled()'],
          correctOptionIndex: 3,
          marks: 3,
          difficulty: 'Medium'
        },
        {
          questionText: 'Which React hook avoids expensive recalculations unless dependencies change?',
          options: ['useEffect', 'useMemo', 'useState', 'useContext'],
          correctOptionIndex: 1,
          marks: 2,
          difficulty: 'Medium'
        }
      ]
    },
    {
      title: 'MongoDB Atlas & Distributed Data Modeling',
      description: 'Deep dive into aggregation pipelines, compound indexes, schema references, and Atlas best practices.',
      subject: 'Databases',
      category: 'MongoDB',
      difficulty: 'Hard',
      createdBy: hostUser._id,
      isPublished: true,
      questions: [
        {
          questionText: 'Which aggregation stage performs a left outer join with another collection in the same database?',
          options: ['$match', '$group', '$lookup', '$unwind'],
          correctOptionIndex: 2,
          marks: 3,
          difficulty: 'Medium'
        },
        {
          questionText: 'What protocol prefix is used by MongoDB Atlas DNS seed list connection strings?',
          options: ['mongodb+tls://', 'mongodb+srv://', 'atlas+tcp://', 'mongo+https://'],
          correctOptionIndex: 1,
          marks: 3,
          difficulty: 'Easy'
        },
        {
          questionText: 'For an index { role: 1, isActive: 1, createdAt: -1 }, which query leverages the leftmost prefix rule efficiently?',
          options: [
            'Filtering only by createdAt',
            'Filtering only by isActive',
            'Filtering by role and isActive',
            'Regex search on email'
          ],
          correctOptionIndex: 2,
          marks: 4,
          difficulty: 'Hard'
        }
      ]
    }
  ];

  for (const quizData of sampleQuizzes) {
    const exists = await Quiz.findOne({ title: quizData.title, createdBy: hostUser._id });
    if (!exists) {
      await Quiz.create(quizData);
      console.log(`Created quiz: ${quizData.title}`);
    } else {
      console.log(`Existing quiz: ${quizData.title}`);
    }
  }

  console.log('\nQuizify seed completed successfully!');
  console.log('Seeded accounts (override anytime via server/.env):');
  console.log(`  Admin:   ${usersToSeed[0].email}`);
  console.log(`  Host:    ${usersToSeed[1].email}`);
  console.log(`  Student: ${usersToSeed[2].email}`);
  if (!process.env.ADMIN_PASSWORD) {
    console.log('  Tip: Set ADMIN_EMAIL, ADMIN_NAME, and ADMIN_PASSWORD in server/.env before deploying.');
  }
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
