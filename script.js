document.addEventListener('DOMContentLoaded', () => {
    const scheduleContainer = document.getElementById('schedule-container');
    const filterBtns = document.querySelectorAll('.filter-btn');
    let allData = {};

    async function loadData() {
        try {
            const [kanjirappallyRes, erumelyRes] = await Promise.all([
                fetch('kanjirappally.json'),
                fetch('erumely.json')
            ]);
            allData.kanjirappally = await kanjirappallyRes.json();
            allData.erumely = await erumelyRes.json();
            
            displaySchedule('all');
        } catch (error) {
            scheduleContainer.innerHTML = "<p>Error loading schedule data. Please try again later.</p>";
            console.error("Failed to load data:", error);
        }
    }

    function displaySchedule(direction) {
        scheduleContainer.innerHTML = '';
        let scheduleData;

        if (direction === 'all') {
            scheduleData = [...allData.kanjirappally, ...allData.erumely];
        } else {
            scheduleData = allData[direction];
        }
        
        if (!scheduleData) return;

        const sortedSchedule = scheduleData.sort((a, b) => parseTime(a.time) - parseTime(b.time));

        const now = new Date();
        const currentTime = now.getHours() * 100 + now.getMinutes();
        
        let lastPassedBusElement = null;
        
        sortedSchedule.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            const itemTime = parseTime(item.time);

            if (itemTime >= currentTime) {
                card.classList.add('upcoming');
            }

            if (itemTime < currentTime) {
                lastPassedBusElement = card;
            }

            card.innerHTML = `
                <div class="card-details">
                    <div class="detail-row">
                        <i class="fa-solid fa-bus"></i>
                        <span class="card-time">${item.time}</span>
                    </div>
                    <div class="detail-row">
                        <i class="fa-solid fa-map-pin"></i>
                        <span class="card-destination">${item.destination}</span>
                    </div>
                </div>
                <span class="card-name">${item.name}</span>
            `;
            scheduleContainer.appendChild(card);
        });

        if (lastPassedBusElement) {
            lastPassedBusElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    }

    function parseTime(timeStr) {
        const [time, modifier] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;
        return hours * 100 + minutes;
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active-filter'));
            btn.classList.add('active-filter');
            const direction = btn.id.replace('filter-', '');
            displaySchedule(direction);
        });
    });

    loadData();
});