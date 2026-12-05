document.addEventListener('DOMContentLoaded', () => {
    const participantNameInput = document.getElementById('participant-name');
    const addParticipantBtn = document.getElementById('add-participant');
    const participantList = document.getElementById('participant-list');
    const themeSelect = document.getElementById('theme-select');
    const durationInput = document.getElementById('duration');
    const startRaceBtn = document.getElementById('start-race');
    const stopRaceBtn = document.getElementById('stop-race');
    const resetRaceBtn = document.getElementById('reset-race');

    const openImportBtn = document.getElementById('open-import');
    const closeImportBtn = document.getElementById('close-import');
    const confirmImportBtn = document.getElementById('confirm-import');
    const importModal = document.getElementById('import-modal');
    const importArea = document.getElementById('import-area');
    const importProfileName = document.getElementById('import-profile-name');
    const saveImportProfileBtn = document.getElementById('save-import-profile');

    const profileNameInput = document.getElementById('profile-name');
    const saveProfileBtn = document.getElementById('save-profile');
    const profileSelect = document.getElementById('profile-select');
    const loadProfileBtn = document.getElementById('load-profile');
    const deleteProfileBtn = document.getElementById('delete-profile');

    const setupSection = document.getElementById('setup-section');
    const raceSection = document.getElementById('race-section');
    const leaderboardSection = document.getElementById('leaderboard-section');

    const timerDisplay = document.getElementById('timer-display');
    const participantsContainer = document.getElementById('participants-container');
    const leaderboardList = document.getElementById('leaderboard-list');

    let participants = JSON.parse(localStorage.getItem('duckRaceParticipants')) || [];
    let profiles = JSON.parse(localStorage.getItem('duckRaceProfiles')) || {};
    let raceInterval = null;
    let timerInterval = null;
    let remainingTime = 0;
    let finishedParticipants = [];

    const themes = {
        ducks: [
            // Standard Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Spider-Man Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23e62117"/><path d="M70 25c2 0 4 2 4 5s-2 5-4 5-4-2-4-5 2-5 4-5zM85 25c2 0 4 2 4 5s-2 5-4 5-4-2-4-5 2-5 4-5z" fill="white" stroke="black" stroke-width="1"/><path d="M50 35c15 0 30 0M68 20v30M55 25l25 20M80 25l-25 20" stroke="black" stroke-width="0.5" fill="none"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Batman Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="black"/><path d="M60 15l5 10h15l5-10-5 5h-15z" fill="black"/><circle cx="75" cy="35" r="3" fill="white"/><circle cx="82" cy="35" r="3" fill="white"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M35 55c0 0 5-10 15-10s15 10 15 10" fill="yellow" opacity="0.5"/></svg>',
            // Donald Trump Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M60 25c5-15 30-10 25 5-5 5-20 0-25-5z" fill="%23ffeb3b"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M25 55l10 15h30l10-15" fill="navy"/><path d="M45 55l5 15 5-15" fill="red"/></svg>',
            // Clown Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="white"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="white"/><circle cx="85" cy="35" r="5" fill="red"/><circle cx="75" cy="32" r="3" fill="blue"/><circle cx="82" cy="32" r="3" fill="blue"/><path d="M60 15c-5-5-15-5-20 0s-5 15 0 20" fill="orange"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // UK Policeman Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M60 22h16l-2-12h-12z" fill="black"/><path d="M60 18h16v2h-16z" fill="white" stroke="black" stroke-width="0.5"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M20 55h50v15h-50z" fill="navy"/><path d="M20 62h50v2h-50z" fill="white" stroke="black" stroke-width="0.2"/></svg>',
            // Village People - Construction Worker
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M60 22c0-8 16-8 16 0z" fill="yellow"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M25 55h40v10h-40z" fill="orange"/></svg>',
            // Village People - Cowboy
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M55 20c0-5 25-5 25 0v5h-25z" fill="%23795548"/><path d="M50 25h35v2h-35z" fill="%23795548"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M30 65l5 5h10l5-5" fill="none" stroke="%23795548" stroke-width="2"/></svg>',
            // Village People - Native American
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M68 5v17M62 8v14M74 8v14M56 12v10M80 12v10" stroke="white" stroke-width="3"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M60 22h16v2h-16z" fill="red"/></svg>',
            // Village People - Biker
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M60 22h16l-2-5h-12z" fill="black"/><path d="M65 28h15v4h-15z" fill="black"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M25 55h40v15h-40z" fill="black"/></svg>',
            // Village People - Soldier
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M60 22c0-8 16-8 16 0z" fill="%234b5320"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M20 55h50v15h-50z" fill="%234b5320"/></svg>',
            // Village People - Cop (US style)
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ffd700"/><path d="M60 22h16v-4l-8-2-8 2z" fill="navy"/><circle cx="78" cy="35" r="3"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M25 55h40v15h-40z" fill="navy"/><path d="M45 60h5v5h-5z" fill="gold"/></svg>',
            // Generic Green Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%234caf50"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic Pink Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23e91e63"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic Blue Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%232196f3"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic Purple Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%239c27b0"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic White Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="white"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic Orange Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23ff9800"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic Teal Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23009688"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Generic Grey Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25zM50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%239e9e9e"/><circle cx="78" cy="35" r="4"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>'
        ],
        santas: [
            '🎅', '🎅🏻', '🎅🏼', '🎅🏽', '🎅🏾', '🎅🏿', 
            '🎅', '🎅🏻', '🎅🏼', '🎅🏽', '🎅🏾', '🎅🏿',
            '🎅', '🎅🏻', '🎅🏼', '🎅🏽', '🎅🏾', '🎅🏿',
            '🎅', '🎅🏻'
        ],
        fish: ['🐟', '🐠', '🐡', '🐙', '🦑', '🦐', '🦞', '🦀', '🦈', '🐋', '🐳', '🐬', '🦦', '🦭', '🐊', '🐢', '🐡', '🐠', '🐟', '🐙']
    };

    function shuffle(array) {
        let currentIndex = array.length;
        while (currentIndex != 0) {
            let randomIndex = Math.floor(Math.random() * currentIndex);
            currentIndex--;
            [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
        }
        return array;
    }

    function updateParticipantList() {
        participantList.innerHTML = '';
        participants.forEach((name, index) => {
            const li = document.createElement('li');
            
            const nameSpan = document.createElement('span');
            nameSpan.textContent = name;
            nameSpan.className = 'participant-name-text';
            li.appendChild(nameSpan);

            const btnGroup = document.createElement('div');
            btnGroup.className = 'btn-group';

            const editBtn = document.createElement('button');
            editBtn.textContent = '✎';
            editBtn.className = 'edit-btn';
            editBtn.onclick = () => {
                const newName = prompt('Edit participant name:', name);
                if (newName && newName.trim()) {
                    participants[index] = newName.trim();
                    saveParticipants();
                    updateParticipantList();
                }
            };
            btnGroup.appendChild(editBtn);

            const removeBtn = document.createElement('button');
            removeBtn.textContent = '✖';
            removeBtn.className = 'remove-btn';
            removeBtn.onclick = () => {
                participants.splice(index, 1);
                saveParticipants();
                updateParticipantList();
            };
            btnGroup.appendChild(removeBtn);

            li.appendChild(btnGroup);
            participantList.appendChild(li);
        });
        saveParticipants();
    }

    function updateProfileSelect() {
        profileSelect.innerHTML = '<option value="">-- Load Profile --</option>';
        Object.keys(profiles).forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            profileSelect.appendChild(option);
        });
    }

    function saveProfiles() {
        localStorage.setItem('duckRaceProfiles', JSON.stringify(profiles));
    }

    saveProfileBtn.onclick = () => {
        const profileName = profileNameInput.value.trim();
        if (!profileName) {
            alert('Please enter a profile name.');
            return;
        }
        if (participants.length === 0) {
            alert('Add participants before saving a profile.');
            return;
        }
        profiles[profileName] = [...participants];
        saveProfiles();
        updateProfileSelect();
        profileNameInput.value = '';
        alert(`Profile "${profileName}" saved!`);
    };

    loadProfileBtn.onclick = () => {
        const selected = profileSelect.value;
        if (selected && profiles[selected]) {
            participants = [...profiles[selected]];
            profileNameInput.value = selected; // Populate for editing
            saveParticipants();
            updateParticipantList();
        } else {
            alert('Please select a profile to load.');
        }
    };

    deleteProfileBtn.onclick = () => {
        const selected = profileSelect.value;
        if (selected && profiles[selected]) {
            if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
                delete profiles[selected];
                saveProfiles();
                updateProfileSelect();
            }
        } else {
            alert('Please select a profile to delete.');
        }
    };

    openImportBtn.onclick = () => {
        importArea.value = participants.join('\n');
        importProfileName.value = '';
        importModal.classList.remove('hidden');
    };

    closeImportBtn.onclick = () => {
        importModal.classList.add('hidden');
    };

    function getImportedNames() {
        const text = importArea.value.trim();
        return text.split('\n')
            .map(n => n.trim())
            .filter(n => n.length > 0)
            .slice(0, 20);
    }

    confirmImportBtn.onclick = () => {
        const names = getImportedNames();
        if (names.length === 0) {
            alert('Please enter some names.');
            return;
        }
        participants = names;
        saveParticipants();
        updateParticipantList();
        importModal.classList.add('hidden');
    };

    saveImportProfileBtn.onclick = () => {
        const names = getImportedNames();
        const profileName = importProfileName.value.trim();

        if (names.length === 0) {
            alert('Please enter some names.');
            return;
        }
        if (!profileName) {
            alert('Please enter a profile name.');
            return;
        }

        profiles[profileName] = [...names];
        saveProfiles();
        updateProfileSelect();
        
        participants = names;
        saveParticipants();
        updateParticipantList();

        importModal.classList.add('hidden');
        alert(`Profile "${profileName}" saved and loaded!`);
    };

    function saveParticipants() {
        localStorage.setItem('duckRaceParticipants', JSON.stringify(participants));
    }

    addParticipantBtn.onclick = () => {
        const name = participantNameInput.value.trim();
        if (name && participants.length < 20) {
            participants.push(name);
            participantNameInput.value = '';
            saveParticipants();
            updateParticipantList();
        } else if (participants.length >= 20) {
            alert('Maximum 20 participants allowed.');
        }
    };

    function startRace() {
        if (participants.length === 0) {
            alert('Add some participants first!');
            return;
        }

        setupSection.classList.add('hidden');
        raceSection.classList.remove('hidden');
        leaderboardSection.classList.add('hidden');

        const selectedTheme = themeSelect.value;
        const raceTrack = document.getElementById('race-track');
        raceTrack.className = `theme-${selectedTheme}`;

        const duration = parseInt(durationInput.value);
        remainingTime = duration;
        updateTimerDisplay();

        finishedParticipants = [];
        participantsContainer.innerHTML = '';

        const availableAvatars = shuffle([...themes[selectedTheme]]);

        participants.forEach((name, index) => {
            const lane = document.createElement('div');
            lane.className = 'participant-lane';
            
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            const avatarContent = availableAvatars[index % availableAvatars.length];
            
            if (avatarContent.startsWith('data:image')) {
                avatar.style.backgroundImage = `url('${avatarContent}')`;
                avatar.textContent = '';
            } else {
                avatar.textContent = avatarContent;
                avatar.style.backgroundImage = '';
            }
            
            avatar.style.left = 'calc(0% - 24px)';
            
            const label = document.createElement('div');
            label.className = 'avatar-label';
            label.textContent = name;
            
            avatar.appendChild(label);
            lane.appendChild(avatar);
            participantsContainer.appendChild(lane);

            // Store progress
            avatar.dataset.progress = 0;
            avatar.dataset.name = name;
            avatar.dataset.finished = 'false';
        });

        timerInterval = setInterval(() => {
            remainingTime--;
            updateTimerDisplay();
            if (remainingTime <= 0) {
                stopRace();
            }
        }, 1000);

        raceInterval = setInterval(() => {
            const avatars = document.querySelectorAll('.avatar');
            let allFinished = true;

            // Sort by progress for finish line ranking
            const racingAvatars = Array.from(avatars).filter(a => a.dataset.finished === 'false');
            
            avatars.forEach(avatar => {
                if (avatar.dataset.finished === 'true') return;
                
                allFinished = false;
                let progress = parseFloat(avatar.dataset.progress);
                
                // Random speed with a bit of variation to make it look natural
                // Step calculation: we want to finish roughly within 'duration' seconds.
                // Race interval is 100ms, so 10 steps per second.
                // Total steps = duration * 10.
                // Average step = 100 / (duration * 10).
                const baseStep = 10 / duration;
                const step = (Math.random() * baseStep) + (Math.random() * baseStep);
                progress += step;
                
                if (progress >= 100) {
                    progress = 100;
                    avatar.dataset.finished = 'true';
                    finishedParticipants.push(avatar.dataset.name);
                }
                
                avatar.dataset.progress = progress;
                avatar.style.left = `calc(${progress}% - 24px)`; // Offset for avatar width
            });

            if (allFinished) {
                stopRace();
            }
        }, 100);
    }

    function updateTimerDisplay() {
        const mins = Math.floor(remainingTime / 60).toString().padStart(2, '0');
        const secs = (remainingTime % 60).toString().padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }

    function stopRace() {
        clearInterval(timerInterval);
        clearInterval(raceInterval);
        
        // Add remaining participants who didn't finish to the leaderboard in their current order
        const avatars = Array.from(document.querySelectorAll('.avatar'));
        const unfinished = avatars
            .filter(a => a.dataset.finished === 'false')
            .sort((a, b) => b.dataset.progress - a.dataset.progress);
        
        unfinished.forEach(a => finishedParticipants.push(a.dataset.name));

        showLeaderboard();
    }

    function showLeaderboard() {
        raceSection.classList.add('hidden');
        leaderboardSection.classList.remove('hidden');
        
        leaderboardList.innerHTML = '';
        finishedParticipants.forEach((name, index) => {
            const li = document.createElement('li');
            li.textContent = name;
            leaderboardList.appendChild(li);
        });
    }

    startRaceBtn.onclick = startRace;
    stopRaceBtn.onclick = stopRace;
    resetRaceBtn.onclick = () => {
        leaderboardSection.classList.add('hidden');
        setupSection.classList.remove('hidden');
    };

    updateParticipantList();
    updateProfileSelect();
});
