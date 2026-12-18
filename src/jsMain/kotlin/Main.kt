
import kotlinx.browser.document

fun main() {
    document.body!!.innerHTML = """
        <style>
            * {
                box-sizing: border-box;
            }

            body {
                margin: 0;
                font-family: Arial, sans-serif;
                color: #172554;
                background: #f5f7fb;
            }

            header {
                background: #102b55;
                color: white;
                padding: 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                flex-wrap: wrap;
                gap: 15px;
            }

            header h2 {
                margin: 0;
            }

            nav a {
                color: white;
                text-decoration: none;
                margin: 8px;
            }

            .hero {
                text-align: center;
                padding: 75px 20px;
                background: #e7efff;
            }

            .hero h1 {
                font-size: 38px;
            }

            .hero p {
                font-size: 18px;
                line-height: 1.6;
            }

            .btn {
                display: inline-block;
                background: #167a55;
                color: white;
                padding: 13px 24px;
                border-radius: 8px;
                text-decoration: none;
                margin: 8px;
            }

            .courses {
                padding: 35px 20px;
                text-align: center;
            }

            .course-card {
                background: white;
                padding: 25px;
                margin: 12px auto;
                max-width: 350px;
                border-radius: 12px;
                box-shadow: 0 3px 12px #00000010;
            }

            footer {
                background: #102b55;
                color: white;
                text-align: center;
                padding: 25px;
            }

            @media (max-width: 600px) {
                .hero h1 {
                    font-size: 29px;
                }
            }
        </style>

        <header>
            <h2>4U Learning</h2>
            <nav>
                <a href="#home">Home</a>
                <a href="#courses">Courses</a>
                <a href="#about">About</a>
            </nav>
        </header>

        <section class="hero" id="home">
            <h1>Welcome to 4U Learning</h1>

            <p>
                Learn new skills. Develop your knowledge.
                Build your future.
            </p>

            <a class="btn" href="#courses">
                Explore Courses
            </a>

            <a class="btn" href="#register">
                Join Us
            </a>
        </section>

        <section class="courses" id="courses">
            <h2>Our Learning Programs</h2>

            <div class="course-card">
                <h3>Programming</h3>
                <p>Learn programming and software development.</p>
            </div>

            <div class="course-card">
                <h3>Technology</h3>
                <p>Explore modern technology and digital skills.</p>
            </div>

            <div class="course-card">
                <h3>Business</h3>
                <p>Develop your business and professional skills.</p>
            </div>
        </section>

        <section class="courses" id="about">
            <h2>About 4U Learning</h2>
            <p>
                A digital learning platform designed
                to make education accessible.
            </p>
        </section>

        <section class="courses" id="register">
            <h2>Start Learning Today</h2>
            <p>Student registration and login will be connected next.</p>
        </section>

        <footer>
            <p>4U Learning</p>
            <p>Learn. Grow. Succeed.</p>
        </footer>
    """.trimIndent()
}
