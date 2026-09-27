// Member 3 - Review Form

const reviewForm = document.getElementById("reviewForm");
const successMessage = document.getElementById("successMessage");


// Get latest booking
const bookings =
    JSON.parse(localStorage.getItem("member3Bookings")) || [];

const latestBooking =
    bookings.length > 0
        ? bookings[bookings.length - 1]
        : null;


// Show provider information
if (latestBooking) {

    document.getElementById("serviceName").textContent =
        latestBooking.service;

    document.getElementById("providerName").textContent =
        "Provider: " + latestBooking.provider;
}


// Handle review submission
reviewForm.addEventListener("submit", function (event) {

    event.preventDefault();


    // Get selected rating
    const selectedRating =
        document.querySelector(
            'input[name="rating"]:checked'
        );


    // Make sure rating is selected
    if (!selectedRating) {

        alert("Please select a rating.");

        return;
    }


    const rating =
        Number(selectedRating.value);


    const review =
        document.getElementById("review").value.trim();


    // Create review object
    const reviewData = {

        id: Date.now(),

        service: latestBooking
            ? latestBooking.service
            : "Plumbing Service",

        provider: latestBooking
            ? latestBooking.provider
            : "Unknown Provider",

        rating: rating,

        review: review,

        date: new Date().toLocaleDateString()

    };


    // Get previous reviews
    const reviews =
        JSON.parse(localStorage.getItem("member3Reviews")) || [];


    // Add new review
    reviews.push(reviewData);


    // Save reviews
    localStorage.setItem(
        "member3Reviews",
        JSON.stringify(reviews)
    );


    // Show success message
    reviewForm.style.display = "none";

    successMessage.style.display = "block";


    console.log("Review saved:", reviewData);

});