// Member 3 - My Bookings Page

const bookingsList = document.getElementById("bookingsList");
const emptyState = document.getElementById("emptyState");


// Load bookings saved from booking.js
const bookings =
    JSON.parse(localStorage.getItem("member3Bookings")) || [];


// Show bookings
function displayBookings() {

    // No bookings
    if (bookings.length === 0) {
        bookingsList.innerHTML = "";
        emptyState.style.display = "block";
        return;
    }


    // Bookings available
    emptyState.style.display = "none";


    bookingsList.innerHTML = bookings.map(function (booking) {

        const statusClass =
            booking.status.toLowerCase();

        return `
            <div class="booking-item">

                <div class="booking-top">

                    <div class="booking-service">

                        <div class="service-icon">
                            🔧
                        </div>

                        <div>

                            <h3>
                                ${booking.service}
                            </h3>

                            <p>
                                Provider: ${booking.provider}
                            </p>

                        </div>

                    </div>


                    <span class="status ${statusClass}">
                        ${booking.status}
                    </span>

                </div>


                <div class="booking-details">

                    <div class="detail-box">

                        <span>Date</span>

                        <strong>
                            ${booking.date}
                        </strong>

                    </div>


                    <div class="detail-box">

                        <span>Time</span>

                        <strong>
                            ${booking.time}
                        </strong>

                    </div>


                    <div class="detail-box">

                        <span>Price</span>

                        <strong>
                            ₹${booking.price}
                        </strong>

                    </div>


                    <div class="detail-box">

                        <span>Booking ID</span>

                        <strong>
                            #${booking.id}
                        </strong>

                    </div>

                </div>


                <div class="booking-address">

                    <span>
                        Service Address
                    </span>

                    <strong>
                        ${booking.address}
                    </strong>

                </div>

            </div>
        `;

    }).join("");
}


// Display bookings when page loads
displayBookings();