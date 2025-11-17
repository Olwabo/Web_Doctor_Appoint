// Global state
let bookingState = {
    service: null,
    date: null,
    time: null,
    customerInfo: null,
    doctor: null
};

// Global calendar date
let currentDate = new Date();

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    filterServicesByDoctor();      // Show only services relevant to doctor
    autoSelectService();           // Optionally auto-select first service
    initializeServiceSelection();
    initializeCalendar();
    updateProgressBar();
});

// Filter services based on doctor's specialization
function filterServicesByDoctor() {
    const selectedDoctor = JSON.parse(localStorage.getItem("selectedDoctor"));
    if (!selectedDoctor) return;

    bookingState.doctor = selectedDoctor.name; // store selected doctor
    const specialization = selectedDoctor.specialization;
    const serviceCards = document.querySelectorAll('.service-card');

    serviceCards.forEach(card => {
        card.style.display = 'none'; // hide all by default

        if (specialization === "Dentist") {
            const dentalServices = ["dentalConsultation"];
            if (dentalServices.includes(card.dataset.service)) card.style.display = 'block';
        }

        if (specialization === "General Practitioner") {
            const gpServices = ["bloodPressureCheck", "fluVaccination", "covidTest", "glucoseCheck", "woundDressing"];
            if (gpServices.includes(card.dataset.service)) card.style.display = 'block';
        }

        if (specialization === "Physiotherapist") {
            const physioServices = ["physiotherapy"];
            if (physioServices.includes(card.dataset.service)) card.style.display = 'block';
        }

        if (specialization === "Optometrist") {
            const eyeServices = ["eyeTest"];
            if (eyeServices.includes(card.dataset.service)) card.style.display = 'block';
        }
    });
}

// Optionally auto-select the first visible service
function autoSelectService() {
    const firstVisible = document.querySelector('.service-card[style*="display: block"]');
    if (firstVisible) firstVisible.click();
}

// Service Selection
function initializeServiceSelection() {
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('click', function() {
            // Skip hidden services
            if (this.style.display === "none") return;

            serviceCards.forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            bookingState.service = {
                name: this.querySelector('h3').textContent,
                duration: parseInt(this.dataset.duration),
                price: this.querySelector('.price').textContent
            };
        });
    });
}

// Calendar functionality
function initializeCalendar() {
    displayCalendar(currentDate);

    document.getElementById('prevMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        displayCalendar(currentDate);
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        displayCalendar(currentDate);
    });
}

function displayCalendar(date) {
    const calendarGrid = document.getElementById('calendarGrid');
    const currentMonth = document.getElementById('currentMonth');

    currentMonth.textContent = date.toLocaleDateString('en-US', { 
        month: 'long', 
        year: 'numeric' 
    });

    calendarGrid.innerHTML = '';

    // Add day headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day header';
        dayHeader.textContent = day;
        calendarGrid.appendChild(dayHeader);
    });

    // Get first day and total days
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const totalDays = lastDay.getDate();

    // Empty cells before first day
    for (let i = 0; i < firstDay.getDay(); i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day disabled';
        calendarGrid.appendChild(emptyCell);
    }

    // Days of the month
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= totalDays; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;

        const currentDay = new Date(date.getFullYear(), date.getMonth(), day);

        if (currentDay < today) {
            dayElement.classList.add('disabled');
        } else {
            dayElement.addEventListener('click', function() {
                document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                this.classList.add('selected');
                bookingState.date = currentDay;
            });
        }

        calendarGrid.appendChild(dayElement);
    }
}

// Generate Time Slots
function generateTimeSlots() {
    if (!bookingState.date) return;

    const timeSlots = document.getElementById('timeSlots');
    timeSlots.innerHTML = '';

    const slots = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
        '16:00', '16:30', '17:00'
    ];

    slots.forEach(slot => {
        const timeElement = document.createElement('div');
        timeElement.className = 'time-slot';
        timeElement.textContent = slot;
        timeElement.addEventListener('click', function() {
            document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
            this.classList.add('selected');
            bookingState.time = slot;
        });
        timeSlots.appendChild(timeElement);
    });
}

// Step Navigation
function nextStep(currentStep) {
    if (currentStep === 1 && !bookingState.service) {
        alert('Please select a service');
        return;
    }
    if (currentStep === 2 && !bookingState.date) {
        alert('Please select a date');
        return;
    }
    if (currentStep === 3 && !bookingState.time) {
        alert('Please select a time');
        return;
    }

    if (currentStep === 2) generateTimeSlots();

    document.getElementById(`step${currentStep}`).classList.remove('active');
    document.getElementById(`step${currentStep + 1}`).classList.add('active');
    updateProgressBar(currentStep);
}

function prevStep(currentStep) {
    document.getElementById(`step${currentStep}`).classList.remove('active');
    document.getElementById(`step${currentStep - 1}`).classList.add('active');
    updateProgressBar(currentStep - 2);
}

function updateProgressBar(currentStep = 0) {
    const progressSteps = document.querySelectorAll('.progress-step');
    progressSteps.forEach((step, index) => {
        step.classList.remove('active', 'completed');
        if (index === currentStep) step.classList.add('active');
        else if (index < currentStep) step.classList.add('completed');
    });
}

// Booking Submission
function submitBooking() {
    const form = document.getElementById('customerForm');
    if (!form.checkValidity()) {
        alert('Please fill in all required fields');
        return;
    }

    bookingState.customerInfo = {
        name: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        notes: document.getElementById('notes').value
    };

    const allAppointments = JSON.parse(localStorage.getItem("appointments")) || [];
    allAppointments.push({
        doctor: bookingState.doctor,
        service: bookingState.service,
        date: bookingState.date.toLocaleDateString(),
        time: bookingState.time,
        customerInfo: bookingState.customerInfo
    });
    localStorage.setItem("appointments", JSON.stringify(allAppointments));

    // Confirmation summary
    document.getElementById('summaryService').textContent = bookingState.service.name;
    document.getElementById('summaryDate').textContent = bookingState.date.toLocaleDateString();
    document.getElementById('summaryTime').textContent = bookingState.time;
    document.getElementById('summaryName').textContent = bookingState.customerInfo.name;
    document.getElementById('summaryEmail').textContent = bookingState.customerInfo.email;

    document.getElementById('step4').classList.remove('active');
    document.getElementById('step5').classList.add('active');
    updateProgressBar(4);

    console.log('Booking submitted:', bookingState);
}

// Reset Booking
function newBooking() {
    bookingState = {
        service: null,
        date: null,
        time: null,
        customerInfo: null,
        doctor: bookingState.doctor // keep the same doctor if desired
    };

    document.querySelectorAll('.service-card').forEach(card => card.classList.remove('selected'));
    document.querySelectorAll('.calendar-day').forEach(day => day.classList.remove('selected'));
    document.querySelectorAll('.time-slot').forEach(slot => slot.classList.remove('selected'));
    document.getElementById('customerForm').reset();

    document.getElementById('step5').classList.remove('active');
    document.getElementById('step1').classList.add('active');
    updateProgressBar(0);
}

// Go back Home
function goHome() {
    window.location.href = "index.html"; // adjust path
}
