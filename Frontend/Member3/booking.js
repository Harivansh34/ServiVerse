// Member 3 - Booking Page

// Update provider name in booking summary
const providerSelect = document.getElementById("provider");
const summaryProvider = document.getElementById("summaryProvider");

providerSelect.addEventListener("change", function () {
    if (this.value === "") {
        summaryProvider.textContent = "Not selected";
    } else {
        summaryProvider.textContent = this.value;
    }
});


// Go back to previous page
function goBack() {
    history.back();
}


// Handle booking form submission
const bookingForm = document.getElementById("bookingForm");

bookingForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const provider = document.getElementById("provider").value;
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;
    const address = document.getElementById("address").value;
    const instructions = document.getElementById("instructions").value;

    const booking = {
        id: Date.now(),
        service: "Plumbing Service",
        price: 500,
        provider: provider,
        date: date,
        time: time,
        address: address,
        instructions: instructions,
        status: "Pending"
    };


    // Get previous Member 3 bookings
    const bookings =
        JSON.parse(localStorage.getItem("member3Bookings")) || [];


    // Add new booking
    bookings.push(booking);


    // Save bookings
    localStorage.setItem(
        "member3Bookings",
        JSON.stringify(bookings)
    );


    // Show confirmation
    alert("Booking confirmed successfully!");


    // Clear form
    bookingForm.reset();

    summaryProvider.textContent = "Not selected";
});