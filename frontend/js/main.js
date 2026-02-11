document.addEventListener('DOMContentLoaded', () => {
    // Skeleton Loading Logic
    const resultsContainer = document.getElementById('results-container');
    const doctorSelect = document.getElementById('doctor-select');
    let allDoctors = [];

    function showSkeletons(count = 3) {
        if (!resultsContainer) return;
        resultsContainer.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const skeletonHTML = `
                <div class="skeleton-card">
                    <div class="skeleton-avatar"></div>
                    <div class="skeleton-content">
                        <div class="skeleton-line"></div>
                        <div class="skeleton-line short"></div>
                    </div>
                </div>
            `;
            resultsContainer.innerHTML += skeletonHTML;
        }
    }

    // --- Fetch and Render Doctors ---
    async function fetchDoctors() {
        try {
            // Using the API from localhost:3000
            const response = await fetch('http://localhost:3000/api/doctors');
            if (!response.ok) throw new Error('Failed to fetch doctors');

            allDoctors = await response.json();
            renderDoctors(allDoctors);
            populateDoctorSelect(allDoctors);
        } catch (error) {
            console.error('Error loading doctors:', error);
            if (resultsContainer) {
                resultsContainer.innerHTML = '<p>Unable to load doctors at this time. Please ensure backend is running.</p>';
            }
        }
    }

    function renderDoctors(doctors) {
        if (!resultsContainer) return;
        resultsContainer.innerHTML = '';

        if (doctors.length === 0) {
            resultsContainer.innerHTML = '<p>No doctors found.</p>';
            return;
        }

        doctors.forEach(doc => {
            // Use placeholder if image path invalid or local
            const imgSrc = doc.image || 'https://via.placeholder.com/100x100?text=Dr';

            const card = document.createElement('div');
            card.className = 'doctor-card';
            card.innerHTML = `
                <div class="doctor-header">
                    ${doc.available ? '<div class="availability-badge"><i class="fas fa-check-circle"></i> Available Today</div>' : ''}
                    <div class="doctor-img-container">
                        <img src="${imgSrc}" alt="${doc.name}" class="doctor-img" onerror="this.src='https://via.placeholder.com/100?text=Dr'">
                    </div>
                </div>
                <div class="doctor-body">
                    <h3 class="doctor-name">${doc.name}</h3>
                    <p class="doctor-specialty">${doc.specialty}</p>
                    <div class="doctor-stats">
                        <div class="stat-item">
                            <i class="fas fa-star rating-star"></i>
                            <span>${doc.rating}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-briefcase-medical"></i>
                            <span>${doc.experience}</span>
                        </div>
                    </div>
                    <a href="#book" class="book-btn" onclick="selectDoctor(${doc.id})">Book Appointment</a>
                </div>
            `;
            resultsContainer.appendChild(card);
        });
    }

    function populateDoctorSelect(doctors) {
        if (!doctorSelect) return;
        // Keep the first default option
        const defaultOption = doctorSelect.querySelector('option[value=""]');
        doctorSelect.innerHTML = '';
        if (defaultOption) doctorSelect.appendChild(defaultOption);

        doctors.forEach(doc => {
            const option = document.createElement('option');
            option.value = doc.id;
            option.textContent = `${doc.name} (${doc.specialty})`;
            doctorSelect.appendChild(option);
        });
    }

    // Expose selectDoctor to global scope so onclick works
    window.selectDoctor = (doctorId) => {
        if (doctorSelect) {
            doctorSelect.value = doctorId;
            // Scroll to book section
            document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
        }
    };

    // --- Search Logic ---
    const searchInput = document.getElementById('doctor-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = allDoctors.filter(doc =>
                doc.name.toLowerCase().includes(term) ||
                doc.specialty.toLowerCase().includes(term)
            );
            renderDoctors(filtered);
        });
    }

    // --- Modal Logic ---
    const modal = document.getElementById('booking-modal');
    const closeModal = document.querySelector('.close-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const form = document.getElementById('appointment-form');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get values
            const name = document.getElementById('name').value;
            const doctorId = document.getElementById('doctor-select').value;
            const date = document.getElementById('date').value;

            // Find doctor name
            const doctor = allDoctors.find(d => d.id == doctorId);
            const doctorName = doctor ? doctor.name : 'Unknown Doctor';

            // Populate Modal
            if (modal) {
                document.getElementById('modal-patient-name').textContent = name;
                document.getElementById('modal-doctor-name').textContent = doctorName;
                document.getElementById('modal-date').textContent = date;

                // Show Modal
                modal.style.display = 'block';
            }

            // Allow form reset but maybe wait if we were sending data to backend
            form.reset();
        });
    }

    // Close Modal Events
    if (closeModal) closeModal.onclick = () => modal.style.display = 'none';
    if (closeModalBtn) closeModalBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    };

    // Initialize
    showSkeletons();

    // Mobile Menu
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            console.log('Mobile menu toggled');
        });
    }

    // Delay fetch slightly to show skeleton effect
    setTimeout(() => {
        fetchDoctors();
    }, 800);
    // --- Scroll Animations ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach(el => observer.observe(el));
});
