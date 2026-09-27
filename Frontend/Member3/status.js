// Member 3 - Booking Status Page

const statusContainer =
    document.getElementById("statusContainer");

const noBooking =
    document.getElementById("noBooking");


// Get saved bookings
const bookings =
    JSON.parse(localStorage.getItem("member3Bookings")) || [];


// Get the latest booking
const booking = bookings.length > 0
    ? bookings[bookings.length - 1]
    : null;


// Show booking status
function displayStatus() {

    if (!booking) {
        statusContainer.innerHTML = "";
        noBooking.style.display = "block";
        return;
    }


    noBooking.style.display = "none";


    // Current status
    const currentStatus = booking.status || "Pending";


    // Status steps
    const statusOrder = [
        "Pending",
        "Confirmed",
        "Completed"
    ];


    const currentIndex =
        statusOrder.indexOf(currentStatus);


    statusContainer.innerHTML = `

        <section class="status-card">

            <div class="status-header">

                <div class="service-info">

                    <div class="service-icon">
                        🔧
                    </div>

                    <div>

                        <h2>
                            ${booking.service}
                        </h2>

                        <p>
                            Provider: ${booking.provider}
                        </p>

                    </div>

                </div>


                <div class="current-status">

                    <span>
                        Current Status
                    </span>

                    <strong>
                        ${currentStatus}
                    </strong>

                </div>

            </div>


            <div class="timeline">

                <div class="
                    timeline-step
                    ${currentIndex >= 0 ? "active" : ""}
                    ${currentIndex > 0 ? "completed" : ""}
                ">

                    <div class="timeline-circle">
                        1
                    </div>

                    <p>
                        Pending
                    </p>

                </div>


                <div class="
                    timeline-step
                    ${currentIndex >= 1 ? "active" : ""}
                    ${currentIndex > 1 ? "completed" : ""}
                ">

                    <div class="timeline-circle">
                        2
                    </div>

                    <p>
                        Confirmed
                    </p>

                </div>


                <div class="
                    timeline-step
                    ${currentIndex >= 2 ? "active" : ""}
                ">

                    <div class="timeline-circle">
                        3
                    </div>

                    <p>
                        Completed
                    </p>

                </div>


                <div class="timeline-step">

                    <div class="timeline-circle">
                        4
                    </div>

                    <p>
                        Review
                    </p>

                </div>

            </div>


            <div class="details-grid">

                <div class="detail-box">

                    <span>
                        Booking ID
                    </span>

                    <strong>
                        #${booking.id}
                    </strong>

                </div>


                <div class="detail-box">

                    <span>
                        Service Price
                    </span>

                    <strong>
                        ₹${booking.price}
                    </strong>

                </div>


                <div class="detail-box">

                    <span>
                        Date
                    </span>

                    <strong>
                        ${booking.date}
                    </strong>

                </div>


                <div class="detail-box">

                    <span>
                        Time
                    </span>

                    <strong>
                        ${booking.time}
                    </strong>

                </div>

            </div>


            <div class="address-box">

                <span>
                    Service Address
                </span>

                <strong>
                    ${booking.address}
                </strong>

            </div>


            <div class="action-buttons">

                <a
                    href="my-bookings.html"
                    class="btn secondary"
                >
                    My Bookings
                </a>

                <a
                    href="booking.html"
                    class="btn primary"
                >
                    New Booking
                </a>

            </div>

        </section>

    `;
}


// Load status when page opens
displayStatus();