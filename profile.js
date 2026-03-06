/*
 * Student Name: leen suleiman, malak hariri, monya sgaiar
 * GitHub Project: https://github.com/leensuleiman-ui/ex1-mickey-debug-dog
 * Date: 2025
 * Description: Node.js Express server for the dynamic profile page (Exercise 2).
 *              Reads profile data from a SQLite database and renders it using EJS.
 *              Route: /profile?id=<profileName>
 */

const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = 3000;

// Serve static files (images, css) from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as the template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Connect to the SQLite database
const db = new sqlite3.Database(
    path.join(__dirname, 'private', 'profiles.db'),
    sqlite3.OPEN_READONLY,
    (err) => {
        if (err) {
            console.error('Error connecting to database:', err.message);
        } else {
            console.log('Connected to the SQLite database.');
        }
    }
);

/*
 * Route: GET /profile?id=<profileId>
 * Fetches all data for the requested profile from the database
 * and renders the profile.ejs template.
 */
app.get('/profile', (req, res) => {
    const id = req.query.id;

    // Query 1: Get main animal info (animal_name + description)
    const animalQuery = `SELECT * FROM animals WHERE animal_name = ?`;

    // Query 2: Get animal traits (trait_name, trait_value)
    const traitsQuery = `SELECT * FROM animal_traits WHERE animal_name = ?`;

    // Query 3: Get reviews ordered by review_number
    const reviewsQuery = `SELECT * FROM reviews WHERE animal_name = ? ORDER BY review_number`;

    // Query 4: Get all other profiles for the "Debugging Squad" section
    const allProfilesQuery = `SELECT animal_name FROM animals WHERE animal_name != ?`;

    db.get(animalQuery, [id], (err, animal) => {
        if (err) {
            console.error('Error fetching animal:', err.message);
            return res.status(500).send('Database error');
        }

        // Debug log - can be removed later
        console.log('id received:', id);
        console.log('animal found:', animal);

        // If no animal found, return a clear error
        if (!animal) {
            return res.status(404).send('Profile not found: ' + id);
        }

        db.all(traitsQuery, [id], (err, traits) => {
            if (err) {
                console.error('Error fetching traits:', err.message);
                return res.status(500).send('Database error');
            }

            db.all(reviewsQuery, [id], (err, reviews) => {
                if (err) {
                    console.error('Error fetching reviews:', err.message);
                    return res.status(500).send('Database error');
                }

                db.all(allProfilesQuery, [id], (err, otherProfiles) => {
                    if (err) {
                        console.error('Error fetching other profiles:', err.message);
                        return res.status(500).send('Database error');
                    }

                    // Render the EJS template with all collected data
                    res.render('profile', {
                        id: id,
                        animal: animal,
                        traits: traits,
                        reviews: reviews,
                        otherProfiles: otherProfiles
                    });
                });
            });
        });
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});