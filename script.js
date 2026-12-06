/**
 * Duck Race Timer - script.js
 * Version: 2026-12-06-1700
 */

// Debug Logger
function log(msg) {
    console.log(msg);
    const logEl = document.getElementById('debug-log');
    if (logEl) {
        const div = document.createElement('div');
        div.textContent = `${new Date().toLocaleTimeString()}: ${msg}`;
        logEl.appendChild(div);
        logEl.scrollTop = logEl.scrollHeight;
    }
}

window.onerror = (msg, url, lineNo, columnNo, error) => {
    log(`Error: ${msg} at line ${lineNo}`);
    return false;
};

document.addEventListener('DOMContentLoaded', () => {
    log("Initializing Duck Race App...");

    // --- State ---
    let participants = [];
    let profiles = {};

    // Load initial data
    try {
        profiles = JSON.parse(localStorage.getItem('duckRaceProfiles')) || {};
        participants = JSON.parse(localStorage.getItem('duckRaceParticipants')) || [];
    } catch (e) {
        log("Storage Load Error: " + e.message);
    }

    // --- DOM Elements ---
    const elements = {
        participantList: document.getElementById('participant-list'),
        profileSelect: document.getElementById('profile-select'),
        themeSelect: document.getElementById('theme-select'),
        durationInput: document.getElementById('duration'),
        startRaceBtn: document.getElementById('start-race'),
        stopRaceBtn: document.getElementById('stop-race'),
        resetRaceBtn: document.getElementById('reset-race'),
        
        createBtn: document.getElementById('create-profile-btn'),
        modifyBtn: document.getElementById('modify-profile-btn'),
        deleteBtn: document.getElementById('delete-profile-btn'),
        
        modal: document.getElementById('profile-modal'),
        modalProfileSelect: document.getElementById('modal-profile-select'),
        modalNameInput: document.getElementById('modal-profile-name'),
        modalTextArea: document.getElementById('modal-participant-area'),
        modalSaveBtn: document.getElementById('modal-save-profile'),
        modalDeleteBtn: document.getElementById('modal-delete-profile'),
        modalCloseBtn: document.getElementById('modal-close'),
        
        setupSection: document.getElementById('setup-section'),
        raceSection: document.getElementById('race-section'),
        leaderboardSection: document.getElementById('leaderboard-section'),
        timerDisplay: document.getElementById('timer-display'),
        participantsContainer: document.getElementById('participants-container'),
        leaderboardList: document.getElementById('leaderboard-list')
    };

    // Check if all critical elements were found
    for (const key in elements) {
        if (!elements[key]) {
            log(`Critical Element Missing: ${key}`);
        }
    }

    // --- Data Persistence ---
    function saveAll() {
        localStorage.setItem('duckRaceProfiles', JSON.stringify(profiles));
        localStorage.setItem('duckRaceParticipants', JSON.stringify(participants));
    }

    // --- UI Update Logic ---
    function updateParticipantList() {
        if (!elements.participantList) return;
        elements.participantList.innerHTML = '';
        
        participants.forEach((name, index) => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span class="participant-name-text">${name}</span>
                <div class="btn-group">
                    <button class="edit-btn" title="Edit">✎</button>
                    <button class="remove-btn" title="Remove">✖</button>
                </div>
            `;
            
            li.querySelector('.edit-btn').onclick = () => {
                const newName = prompt('Edit participant name:', name);
                if (newName && newName.trim()) {
                    participants[index] = newName.trim();
                    saveAll();
                    updateParticipantList();
                }
            };
            
            li.querySelector('.remove-btn').onclick = () => {
                participants.splice(index, 1);
                saveAll();
                updateParticipantList();
            };
            
            elements.participantList.appendChild(li);
        });
    }

    function updateProfileDropdowns() {
        const profileNames = Object.keys(profiles).sort();
        
        const mainOptions = ['<option value="">-- Select Profile --</option>']
            .concat(profileNames.map(n => `<option value="${n}">${n}</option>`))
            .join('');
        elements.profileSelect.innerHTML = mainOptions;
        
        const modalOptions = ['<option value="">-- Create New Profile --</option>']
            .concat(profileNames.map(n => `<option value="${n}">${n}</option>`))
            .join('');
        elements.modalProfileSelect.innerHTML = modalOptions;
    }

    // --- Profile Management ---
    function openModal(show, profileName = '') {
        log(`openModal: show=${show}, name=${profileName}`);
        if (show) {
            if (profileName && profiles[profileName]) {
                elements.modalProfileSelect.value = profileName;
                elements.modalNameInput.value = profileName;
                elements.modalTextArea.value = profiles[profileName].join('\n');
                elements.modalDeleteBtn.style.display = 'inline-block';
            } else {
                elements.modalProfileSelect.value = '';
                elements.modalNameInput.value = '';
                elements.modalTextArea.value = '';
                elements.modalDeleteBtn.style.display = 'none';
            }
            
            elements.modal.style.display = 'flex';
            setTimeout(() => {
                if (elements.modalNameInput) elements.modalNameInput.focus();
            }, 100);
        } else {
            elements.modal.style.display = 'none';
        }
    }

    // Expose for global access if needed
    window.openModal = openModal;
    window.saveProfile = saveProfile;
    window.deleteProfile = deleteProfile;

    function saveProfile() {
        const name = elements.modalNameInput.value.trim();
        const rawNames = elements.modalTextArea.value.trim();
        
        if (!name) return alert('Please enter a profile name.');
        
        const names = rawNames.split('\n')
            .map(n => n.trim())
            .filter(n => n.length > 0)
            .slice(0, 20);
            
        if (names.length === 0) return alert('Please enter at least one participant.');
        
        profiles[name] = names;
        participants = [...names];
        
        log(`Profile "${name}" saved with ${names.length} participants`);
        saveAll();
        updateProfileDropdowns();
        elements.profileSelect.value = name;
        updateParticipantList();
        openModal(false);
    }

    function deleteProfile(name) {
        if (!name || !profiles[name]) return;
        if (confirm(`Delete profile "${name}"?`)) {
            delete profiles[name];
            if (elements.profileSelect.value === name) {
                elements.profileSelect.value = '';
                participants = [];
            }
            saveAll();
            updateProfileDropdowns();
            updateParticipantList();
            openModal(false);
        }
    }

    // --- Event Listeners ---
    elements.profileSelect.addEventListener('change', () => {
        const val = elements.profileSelect.value;
        if (val && profiles[val]) {
            participants = [...profiles[val]];
            updateParticipantList();
            saveAll();
        }
    });

    elements.createBtn.addEventListener('click', () => {
        log("Create button clicked");
        openModal(true);
    });
    elements.modifyBtn.addEventListener('click', () => {
        log("Modify button clicked");
        const val = elements.profileSelect.value;
        if (!val) return alert('Select a profile to modify.');
        openModal(true, val);
    });
    elements.deleteBtn.addEventListener('click', () => {
        log("Delete button clicked");
        const val = elements.profileSelect.value;
        if (!val) return alert('Select a profile to delete.');
        deleteProfile(val);
    });

    elements.modalProfileSelect.addEventListener('change', () => {
        const val = elements.modalProfileSelect.value;
        if (val && profiles[val]) {
            elements.modalNameInput.value = val;
            elements.modalTextArea.value = profiles[val].join('\n');
            elements.modalDeleteBtn.style.display = 'inline-block';
        } else {
            elements.modalNameInput.value = '';
            elements.modalTextArea.value = '';
            elements.modalDeleteBtn.style.display = 'none';
        }
    });

    elements.modalSaveBtn.addEventListener('click', () => {
        log("Modal Save button clicked");
        saveProfile();
    });
    elements.modalDeleteBtn.addEventListener('click', () => {
        log("Modal Delete button clicked");
        deleteProfile(elements.modalProfileSelect.value);
    });
    elements.modalCloseBtn.addEventListener('click', () => {
        log("Modal Close button clicked");
        openModal(false);
    });

    // --- Theme Data ---
    const themes = {
        celebrity_ducks: [
            'celebrity_ducks/001-donald-trump.png', 'celebrity_ducks/002-george-clooney.png', 'celebrity_ducks/003-king-charles-iii.png', 'celebrity_ducks/004-barack-obama.png', 'celebrity_ducks/005-dolly-parton.png', 'celebrity_ducks/006-oprah-winfrey.png', 'celebrity_ducks/007-elton-john.png', 'celebrity_ducks/008-taylor-swift.png', 'celebrity_ducks/009-beyonce.png', 'celebrity_ducks/010-snoop-dogg.png', 'celebrity_ducks/011-dwayne-johnson.png', 'celebrity_ducks/012-gordon-ramsay.png', 'celebrity_ducks/013-david-beckham.png', 'celebrity_ducks/014-serena-williams.png', 'celebrity_ducks/015-keanu-reeves.png', 'celebrity_ducks/016-adele.png', 'celebrity_ducks/017-rihanna.png', 'celebrity_ducks/018-lady-gaga.png', 'celebrity_ducks/019-ed-sheeran.png', 'celebrity_ducks/020-billie-eilish.png', 'celebrity_ducks/021-freddie-mercury.png', 'celebrity_ducks/022-elvis-presley.png', 'celebrity_ducks/023-prince.png', 'celebrity_ducks/024-david-bowie.png', 'celebrity_ducks/025-michael-jackson.png', 'celebrity_ducks/026-charlie-chaplin.png', 'celebrity_ducks/027-marilyn-monroe.png', 'celebrity_ducks/028-audrey-hepburn.png', 'celebrity_ducks/029-lucille-ball.png', 'celebrity_ducks/030-buster-keaton.png', 'celebrity_ducks/031-bruce-lee.png', 'celebrity_ducks/032-james-dean.png', 'celebrity_ducks/033-marlon-brando.png', 'celebrity_ducks/034-elizabeth-taylor.png', 'celebrity_ducks/035-judy-garland.png', 'celebrity_ducks/036-cary-grant.png', 'celebrity_ducks/037-katharine-hepburn.png', 'celebrity_ducks/038-gene-kelly.png', 'celebrity_ducks/039-fred-astaire.png', 'celebrity_ducks/040-ginger-rogers.png', 'celebrity_ducks/041-robin-williams.png', 'celebrity_ducks/042-betty-white.png', 'celebrity_ducks/043-sean-connery.png', 'celebrity_ducks/044-carrie-fisher.png', 'celebrity_ducks/045-christopher-lee.png', 'celebrity_ducks/046-alan-rickman.png', 'celebrity_ducks/047-maggie-smith.png', 'celebrity_ducks/048-james-earl-jones.png', 'celebrity_ducks/049-angela-lansbury.png', 'celebrity_ducks/050-ian-mckellen.png', 'celebrity_ducks/051-lionel-messi.png', 'celebrity_ducks/052-cristiano-ronaldo.png', 'celebrity_ducks/053-usain-bolt.png', 'celebrity_ducks/054-simone-biles.png', 'celebrity_ducks/055-lewis-hamilton.png', 'celebrity_ducks/056-shaquille-o-neal.png', 'celebrity_ducks/057-michael-jordan.png', 'celebrity_ducks/058-lebron-james.png', 'celebrity_ducks/059-tiger-woods.png', 'celebrity_ducks/060-roger-federer.png', 'celebrity_ducks/061-rafael-nadal.png', 'celebrity_ducks/062-andy-murray.png', 'celebrity_ducks/063-mo-farah.png', 'celebrity_ducks/064-jessica-ennis-hill.png', 'celebrity_ducks/065-naomi-osaka.png', 'celebrity_ducks/066-stephen-curry.png', 'celebrity_ducks/067-mike-tyson.png', 'celebrity_ducks/068-muhammad-ali.png', 'celebrity_ducks/069-ronda-rousey.png', 'celebrity_ducks/070-lando-norris.png', 'celebrity_ducks/071-greta-thunberg.png', 'celebrity_ducks/072-stephen-hawking.png', 'celebrity_ducks/073-albert-einstein.png', 'celebrity_ducks/074-david-attenborough.png', 'celebrity_ducks/075-steve-irwin.png', 'celebrity_ducks/076-shakira.png', 'celebrity_ducks/077-jennifer-lopez.png', 'celebrity_ducks/078-bruno-mars.png', 'celebrity_ducks/079-harry-styles.png', 'celebrity_ducks/080-dua-lipa.png', 'celebrity_ducks/081-paul-mccartney.png', 'celebrity_ducks/082-ringo-starr.png', 'celebrity_ducks/083-mick-jagger.png', 'celebrity_ducks/084-stevie-wonder.png', 'celebrity_ducks/085-tina-turner.png', 'celebrity_ducks/086-whitney-houston.png', 'celebrity_ducks/087-mariah-carey.png', 'celebrity_ducks/088-cher.png', 'celebrity_ducks/089-celine-dion.png', 'celebrity_ducks/090-madonna.png', 'celebrity_ducks/091-prince-william.png', 'celebrity_ducks/092-catherine-princess-of-wales.png', 'celebrity_ducks/093-queen-elizabeth-ii.png', 'celebrity_ducks/094-rowan-atkinson.png', 'celebrity_ducks/095-ricky-gervais.png', 'celebrity_ducks/096-stephen-fry.png', 'celebrity_ducks/097-judi-dench.png', 'celebrity_ducks/098-daniel-craig.png', 'celebrity_ducks/099-idris-elba.png', 'celebrity_ducks/100-benedict-cumberbatch.png'
        ],
        celebrity_santas: [
            'celebrity_santas/001-donald-trump.png', 'celebrity_santas/002-george-clooney.png', 'celebrity_santas/003-king-charles-iii.png', 'celebrity_santas/004-barack-obama.png', 'celebrity_santas/005-dolly-parton.png', 'celebrity_santas/006-oprah-winfrey.png', 'celebrity_santas/007-elton-john.png', 'celebrity_santas/008-taylor-swift.png', 'celebrity_santas/009-beyonce.png', 'celebrity_santas/010-snoop-dogg.png', 'celebrity_santas/011-dwayne-johnson.png', 'celebrity_santas/012-gordon-ramsay.png', 'celebrity_santas/013-david-beckham.png', 'celebrity_santas/014-serena-williams.png', 'celebrity_santas/015-keanu-reeves.png', 'celebrity_santas/016-adele.png', 'celebrity_santas/017-rihanna.png', 'celebrity_santas/018-lady-gaga.png', 'celebrity_santas/019-ed-sheeran.png', 'celebrity_santas/020-billie-eilish.png', 'celebrity_santas/021-freddie-mercury.png', 'celebrity_santas/022-elvis-presley.png', 'celebrity_santas/023-prince.png', 'celebrity_santas/024-david-bowie.png', 'celebrity_santas/025-michael-jackson.png', 'celebrity_santas/026-charlie-chaplin.png', 'celebrity_santas/027-marilyn-monroe.png', 'celebrity_santas/028-audrey-hepburn.png', 'celebrity_santas/029-lucille-ball.png', 'celebrity_santas/030-buster-keaton.png', 'celebrity_santas/031-bruce-lee.png', 'celebrity_santas/032-james-dean.png', 'celebrity_santas/033-marlon-brando.png', 'celebrity_santas/034-elizabeth-taylor.png', 'celebrity_santas/035-judy-garland.png', 'celebrity_santas/036-cary-grant.png', 'celebrity_santas/037-katharine-hepburn.png', 'celebrity_santas/038-gene-kelly.png', 'celebrity_santas/039-fred-astaire.png', 'celebrity_santas/040-ginger-rogers.png', 'celebrity_santas/041-robin-williams.png', 'celebrity_santas/042-betty-white.png', 'celebrity_santas/043-sean-connery.png', 'celebrity_santas/044-carrie-fisher.png', 'celebrity_santas/045-christopher-lee.png', 'celebrity_santas/046-alan-rickman.png', 'celebrity_santas/047-maggie-smith.png', 'celebrity_santas/048-james-earl-jones.png', 'celebrity_santas/049-angela-lansbury.png', 'celebrity_santas/050-ian-mckellen.png', 'celebrity_santas/051-lionel-messi.png', 'celebrity_santas/052-cristiano-ronaldo.png', 'celebrity_santas/053-usain-bolt.png', 'celebrity_santas/054-simone-biles.png', 'celebrity_santas/055-lewis-hamilton.png', 'celebrity_santas/056-shaquille-o-neal.png', 'celebrity_santas/057-michael-jordan.png', 'celebrity_santas/058-lebron-james.png', 'celebrity_santas/059-tiger-woods.png', 'celebrity_santas/060-roger-federer.png', 'celebrity_santas/061-rafael-nadal.png', 'celebrity_santas/062-andy-murray.png', 'celebrity_santas/063-mo-farah.png', 'celebrity_santas/064-jessica-ennis-hill.png', 'celebrity_santas/065-naomi-osaka.png', 'celebrity_santas/066-stephen-curry.png', 'celebrity_santas/067-mike-tyson.png', 'celebrity_santas/068-muhammad-ali.png', 'celebrity_santas/069-ronda-rousey.png', 'celebrity_santas/070-lando-norris.png', 'celebrity_santas/071-greta-thunberg.png', 'celebrity_santas/072-stephen-hawking.png', 'celebrity_santas/073-albert-einstein.png', 'celebrity_santas/074-david-attenborough.png', 'celebrity_santas/075-steve-irwin.png', 'celebrity_santas/076-shakira.png', 'celebrity_santas/077-jennifer-lopez.png', 'celebrity_santas/078-bruno-mars.png', 'celebrity_santas/079-harry-styles.png', 'celebrity_santas/080-dua-lipa.png', 'celebrity_santas/081-paul-mccartney.png', 'celebrity_santas/082-ringo-starr.png', 'celebrity_santas/083-mick-jagger.png', 'celebrity_santas/084-stevie-wonder.png', 'celebrity_santas/085-tina-turner.png', 'celebrity_santas/086-whitney-houston.png', 'celebrity_santas/087-mariah-carey.png', 'celebrity_santas/088-cher.png', 'celebrity_santas/089-celine-dion.png', 'celebrity_santas/090-madonna.png', 'celebrity_santas/091-prince-william.png', 'celebrity_santas/092-catherine-princess-of-wales.png', 'celebrity_santas/093-queen-elizabeth-ii.png', 'celebrity_santas/094-rowan-atkinson.png', 'celebrity_santas/095-ricky-gervais.png', 'celebrity_santas/096-stephen-fry.png', 'celebrity_santas/097-judi-dench.png', 'celebrity_santas/098-daniel-craig.png', 'celebrity_santas/099-idris-elba.png', 'celebrity_santas/100-benedict-cumberbatch.png'
        ]
    };

    // --- Race Logic ---
    let raceInterval = null;
    let timerInterval = null;
    let remainingTime = 0;
    let finishedParticipants = [];

    function shuffle(array) {
        let currentIndex = array.length;
        while (currentIndex != 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    function startRace() {
        if (participants.length === 0) {
            alert('Add some participants first!');
            return;
        }

        elements.setupSection.classList.add('hidden');
        elements.raceSection.classList.remove('hidden');
        elements.leaderboardSection.classList.add('hidden');

        const selectedTheme = elements.themeSelect.value;
        document.getElementById('race-track').className = `theme-${selectedTheme}`;

        const duration = parseInt(elements.durationInput.value) || 10;
        remainingTime = duration;
        updateTimerDisplay();

        finishedParticipants = [];
        elements.participantsContainer.innerHTML = '';

        const availableAvatars = shuffle([...themes[selectedTheme]]);

        participants.forEach((name, index) => {
            const lane = document.createElement('div');
            lane.className = 'participant-lane';
            
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            const avatarContent = availableAvatars[index % availableAvatars.length];
            avatar.dataset.avatarContent = avatarContent; 

            if (avatarContent.endsWith('.png')) {
                avatar.style.backgroundImage = `url('${avatarContent}')`;
                avatar.style.borderRadius = '50%';
                avatar.style.backgroundSize = 'cover';
            } else {
                avatar.textContent = avatarContent;
            }
            
            avatar.style.left = 'calc(0% - 24px)';
            
            const label = document.createElement('div');
            label.className = 'avatar-label';
            label.textContent = name;
            
            avatar.appendChild(label);
            lane.appendChild(avatar);
            elements.participantsContainer.appendChild(lane);

            avatar.dataset.progress = 0;
            avatar.dataset.name = name;
            avatar.dataset.finished = 'false';
        });

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();
            if (remainingTime <= 0) stopRace();
        }, 1000);

        raceInterval = setInterval(() => {
            const avatars = document.querySelectorAll('.avatar');
            let allFinished = true;

            avatars.forEach(avatar => {
                if (avatar.dataset.finished === 'true') return;
                allFinished = false;
                let progress = parseFloat(avatar.dataset.progress);
                const baseStep = 10 / duration;
                progress += (Math.random() * baseStep) + (Math.random() * baseStep);
                
                if (progress >= 100) {
                    progress = 100;
                    avatar.dataset.finished = 'true';
                    finishedParticipants.push({
                        name: avatar.dataset.name,
                        avatarContent: avatar.dataset.avatarContent
                    });
                }
                avatar.dataset.progress = progress;
                avatar.style.left = `calc(${progress}% - 24px)`;
            });

            if (allFinished) stopRace();
        }, 100);
    }

    function updateTimerDisplay() {
        const mins = Math.floor(remainingTime / 60).toString().padStart(2, '0');
        const secs = (remainingTime % 60).toString().padStart(2, '0');
        elements.timerDisplay.textContent = `${mins}:${secs}`;
    }

    function stopRace() {
        clearInterval(timerInterval);
        clearInterval(raceInterval);
        
        const avatars = Array.from(document.querySelectorAll('.avatar'));
        const unfinished = avatars
            .filter(a => a.dataset.finished === 'false')
            .sort((a, b) => b.dataset.progress - a.dataset.progress);
        
        unfinished.forEach(a => {
            finishedParticipants.push({
                name: a.dataset.name,
                avatarContent: a.dataset.avatarContent
            });
        });
        showLeaderboard();
    }

    function showLeaderboard() {
        elements.raceSection.classList.add('hidden');
        elements.leaderboardSection.classList.remove('hidden');
        elements.leaderboardList.innerHTML = '';
        finishedParticipants.forEach((p, i) => {
            const li = document.createElement('li');
            li.className = 'leaderboard-item';
            if (i === 0) li.classList.add('gold');
            else if (i === 1) li.classList.add('silver');
            else if (i === 2) li.classList.add('bronze');

            const filename = p.avatarContent.endsWith('.png') ? 
                p.avatarContent.split('/').pop().replace(/\.[^/.]+$/, "").replace(/^\d+-/, "") : "";

            li.innerHTML = `
                <span class="rank">${i + 1}.</span>
                <div class="avatar-thumb" style="${p.avatarContent.endsWith('.png') ? `background-image:url('${p.avatarContent}');border-radius:50%;background-size:cover;` : ''}" title="${filename}">
                    ${p.avatarContent.endsWith('.png') ? '' : p.avatarContent}
                </div>
                <span class="name">${p.name}</span>
            `;
            elements.leaderboardList.appendChild(li);
        });
    }

    elements.startRaceBtn.addEventListener('click', () => {
        log("Start Race button clicked");
        startRace();
    });
    elements.stopRaceBtn.addEventListener('click', () => {
        log("Stop Race button clicked");
        stopRace();
    });
    elements.resetRaceBtn.addEventListener('click', () => {
        log("New Race button clicked");
        elements.leaderboardSection.classList.add('hidden');
        elements.setupSection.classList.remove('hidden');
    });

    // --- Final Initialization ---
    updateParticipantList();
    updateProfileDropdowns();
    log("App ready. Version 2026-12-06-1700");
});
