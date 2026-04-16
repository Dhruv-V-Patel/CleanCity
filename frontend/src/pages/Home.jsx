    import React from 'react'
    import "../styles/MainStyle.css";

    const Home = () => {
    return (
        <div>
        {/* ---------------------------------------------------------- side area Start here ---------------------------------------------------------- */}

        <div id="carouselExampleInterval" class="carousel slide carousel-fade" data-bs-ride="carousel">
            <div class="carousel-indicators">
                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="0" class="active"
                    aria-current="true" aria-label="Slide 1"></button>
                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="1"
                    aria-label="Slide 2"></button>
                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="2"
                    aria-label="Slide 3"></button>
                <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="3"
                    aria-label="Slide 4"></button>
            </div>
            <div class="carousel-inner">
                <div class="carousel-item active">
                    <img src="/Images/Banner4.jpg" class="d-block w-100" alt="Banner 4" />
                </div>
                <div class="carousel-item">
                    <img src="/Images/banner1.jpg" class="d-block w-100" alt="Banner 1" />
                </div>
                <div class="carousel-item">
                    <img src="/Images/Banner6.jpg" class="d-block w-100" alt="Banner 6" />
                </div>
                <div class="carousel-item">
                    <img src="/Images/banner5.jpg" class="d-block w-100" alt="Banner 5" />
                </div>
            </div>
            <button class="carousel-control-prev" type="button" data-bs-target="#carouselExampleInterval"
                data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Previous</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#carouselExampleInterval"
                data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Next</span>
            </button>
        </div>

    {/* <!------------------------------------------------------- side area End here ---------------------------------------------------------------> 

        <!------------------------------------------------------- Map area Start here ---------------------------------------------------------------> */}

        <div class="map">
            <div class="inner">
                <p class="header">GIVEN MAP IS HELP TO IDENTIFY THE PERFECT LOCATION OF GARBAGE.</p>
                {/* <!-- <iframe 
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d73481.04610944117!2d72.3969437345832!3d23.77155331090798!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c5e92a90bc923%3A0x8c46edde038af419!2sUnjha%2C%20Gujarat%20384170!5e0!3m2!1sen!2sin!4v1740744883672!5m2!1sen!2sin"
                    width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade"></iframe> --> */}
                <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d218301.96347909514!2d72.37685288402787!3d23.641882605928686!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c422caf789ef5%3A0x170bbc90b8be8bdc!2sMehsana%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1741781310695!5m2!1sen!2sin"
                    width="800" height="600" allowfullscreen="" loading="lazy"
                    referrerpolicy="no-referrer-when-downgrade"></iframe>
            </div>
        </div>

    {/* <!------------------------------------------------------- Map area End here --------------------------------------------------------------->

        <!----------------------------------------------------- Fature area Start here -------------------------------------------------------------> */}

        <div class="feature">
            <div class="box-container">
                <div class="box">
                    <a href="./_Complaints.php"> <i class="fa-brands fa-telegram"></i>
                        <h3>Register Compalint</h3>
                    </a>
                    <p class="p3">Easy Communication between concerned Department Officers</p>
                </div>
                <div class="box">
                    <a href="./_Feedback.php.php"> <i class="fa-solid fa-thumbs-up"></i>
                        <h3>Rating Us</h3>
                    </a>
                    <p class="p3">You can simply rate us through this and guid or motivate us using this..</p>
                </div>
                <div class="box">
                    <a href="./_AboutUS.php"> <i class="fa-solid fa-circle-info"></i>
                        <h3>Information</h3>
                    </a>
                    <p class="p3">You simply know that who can built this web and which tools to use for it </p>
                </div>
                <div class="box">
                    <a href="./_InstructionToComplaint.php"> <i class="fa-solid fa-circle-question"></i>
                        <h3>Instruction</h3>
                    </a>
                    <p class="p3">In this section you can get the Suggection of fill form</p>
                </div>
            </div>
        </div>

    {/* <!----------------------------------------------------- Fature area End here -------------------------------------------------------------> 

        <!--------------------------------------------------- Banner area Start here -------------------------------------------------------------> */}

        <div class="banner">
            <img src="/Images/banner2.jpg" alt="" />
            <div class="text">
                <h2>CLEAN THE <span>CITY</span>, SAVE THE <span>PLANT </span></h2>
            </div>
        </div>

    {/* <!----------------------------------------------------- Banner area End here -------------------------------------------------------------> */}


        <script src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.11.8/dist/umd/popper.min.js"
            integrity="sha384-I7E8VVD/ismYTF4hNIPjVp/Zjvgyol6VFvRkX/vR+Vc4jQkC+hVqc2pM8ODewa9r" crossorigin="anonymous">
        </script>
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.min.js"
            integrity="sha384-0pUGZvbkm6XF6gxjEnlmuGrJXVbNuzT9qBBavbLwCsOGabYfZo0T0to5eqruptLy" crossorigin="anonymous">
        </script>
        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
            integrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz" crossorigin="anonymous">
        </script>


        </div>
    )
}

export default Home
