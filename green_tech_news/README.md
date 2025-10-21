# GreenTech News Website

## Project Overview

GreenTech News is a web application designed to showcase news and innovations in green technology and sustainability. It features an engaging introductory animation, a dynamic news card display with interactive layouts, and a 3D cube interface to highlight key themes. The project combines a frontend with a  backend to manage news articles, supporting CRUD operations with image uploads.

## Features

- **Introductory Animation**: A visually captivating animation featuring a rotating Earth covered by film strips, culminating in a dramatic slash effect that transitions to the main content.
- **Dynamic News Display**: News articles are presented in two modes:
  - **Carousel Mode**: A 3D rotating carousel for an immersive browsing experience.
  - **Grid Mode**: A responsive grid layout for easy navigation and management.
- **3D Cube Interface**: A cube with six faces, each representing a different green technology theme, with hover-based navigation and smooth transitions.
- **Article Management**: Users can add, edit, and delete news articles, with support for image uploads.
- **Search Functionality**: Real-time search to filter news articles based on title or summary.
- **Backend API**: A Node.js/Express server with SQLite for persistent data storage and file handling.

## Tech Stack

- **Frontend**:
  - HTML5, CSS3, JavaScript
  - CSS Animations for intro sequence and particle effects
- **Backend**:
  - Node.js with Express.js
  - SQLite for database management
  - Multer for handling file uploads
- **Dependencies**:
  - `express`, `cors`, `multer`, `sqlite3`

## Project Structure

```
green-tech-news/
├── backend/
│   ├── server.js           # Express server and API routes
│   ├── database.js         # SQLite database setup
├── frontend/
│   ├── ani_index.html      # Entry page with intro animation
│   ├── ani_style.css       # Styles for intro animation
│   ├── script.js           # Logic for intro animation
│   ├── index.html          # Main news page
│   ├── style.css           # Styles for main news page
│   ├── app.js              # Frontend logic for news management
│   ├── cube_index.html     # 3D cube interface
│   └── article.html        # Individual article page
├── img/                    # Storage for uploaded images
└── README.md               # Project documentation
```

## Installation

1. **Clone the Repository**:

   ```bash
   git clone https://github.com/your-username/green-tech-news.git
   cd green-tech-news
   ```
//////////  
2. **Install Dependencies**:

   ```bash
   npm install
   ```

3. **Set Up the Database**:

   - The SQLite database (`news.db`) is automatically created in the `backend/` directory upon starting the server.
   - Sample data is inserted if the database is empty.

4. **Run the Server**:

   ```bash
   node backend/server.js
   ```

   The server will run on `http://localhost:3000`.

5. **Access the Application**:

   - Open `http://localhost:3000` in your browser to view the intro animation, which transitions to the cube interface and then the main news page.

## Usage

1. **Intro Animation**:

   - The site starts with an environmental-themed animation featuring a rotating Earth and film strips.
   - Click the "Skip Animation" button to jump directly to the cube interface.
   - After the animation, the site transitions to `cube_index.html`.

2. **Cube Interface**:

   - Interact with the 3D cube by hovering over the top, bottom, left, or right zones to rotate between faces.
   - Click a face to navigate to its associated page (currently only the "Green science and technology" face links to `index.html`，The implementation was due to time constraints. The other faces did not achieve the jump function; it was merely an example).

3. **News Page**:

   - Toggle between carousel and grid modes using the "Switch to Grid Layout" button.
   - Use the search bar to filter articles.
   - Add new articles via the "Add News" button, which opens a form for title, summary, URL, and optional image upload.
   - In grid mode, edit or delete articles using the respective buttons on each card.
   - Click "Read Full Article" to view details on `article.html`.

4. **Article Page**:

   - Displays the selected article's title, summary, and image (if available).
   - Includes a "Back to Home" link to return to `index.html`.

## Screenshots

*Placeholder for screenshots (to be added later)*

1. **Intro Animation**:

   ![Intro Animation](imageRead/IntroAnimation.png)

2. **Cube Interface**:

   ![Cube Interface](imageRead/CubeInterface1.png)
   ![Cube Interface](imageRead/CubeInterface2.png)
3. **News Page (Carousel Mode)**:

   ![Carousel Mode](imageRead/CarouselMode.png)

4. **News Page (Grid Mode)**:

   ![Grid Mode](imageRead/GridMode.png)

5. **Article Page**:

   ![Article Page](imageRead/ArticlePage.png)

## API Endpoints

- **GET /articles**: Retrieve all articles.
- **POST /articles**: Create a new article (supports multipart form data for image uploads).
- **PUT /articles/:id**: Update an existing article (supports image replacement).
- **DELETE /articles/:id**: Delete an article and its associated image.

## Notes

- **Image Uploads**: Images are stored in the `img/` directory. Ensure the server has write permissions for this folder.
- **Database**: The SQLite database (`news.db`) is lightweight and suitable for small-scale applications. For the production environment, it is recommended to consider migrating to a more professional and powerful database system.
- **Limitations**: The cube interface currently has placeholder links for most faces except "Green science and technology". Update the `data-url` attributes in `cube_index.html` to link to other pages as needed.Many of the switching functions do not have a smooth animation for the transition, and some of the functions do not have components that are more in line with the theme.

## Future Improvements

- Add user authentication for article management.
- Enhance the cube interface with more interactive content per face.
- Implement pagination or infinite scroll for large numbers of articles.
- Add client-side form validation for better user experience.
- Optimize animations for better performance on mobile devices.

## AI references
- Translation of code files into English:
- Ensure that the text on the hexahedron is oriented in the correct direction：  
In fact, our team intended to create a model for displaying news categories in a hexagonal structure on the cube_index interface. However, we encountered problems with the text always facing the user and the text always being displayed. The complexity of the hierarchy made it impossible to solve using AI, and we learned that the CSS rotation code transform: rotate(45deg) is a simple method provided by AI for rotating the coordinate system after taking action.