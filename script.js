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
            // Realistic Mallard Duck (Male)
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%235d4037"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%232e7d32"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M50 40c-2 0-4 2-4 5s2 10 10 10" fill="none" stroke="white" stroke-width="1"/></svg>',
            // Realistic Mallard Duck (Female)
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%238d6e63"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%238d6e63"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M20 60h40" fill="none" stroke="%235d4037" stroke-width="2" stroke-dasharray="2,2"/></svg>',
            // Wood Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%234e342e"/><path d="M50 40c0-15 8-22 18-22s18 8 18 18c0 5-2 9-5 12" fill="%23004d40"/><circle cx="78" cy="35" r="3" fill="red"/><path d="M85 40l12-3-3 8z" fill="%23ffab00"/><path d="M60 25c5 0 10 5 10 10" fill="none" stroke="white" stroke-width="1"/></svg>',
            // Teal Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%2378909c"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23546e7a"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M68 25c5 5 5 15 0 20" fill="none" stroke="%23009688" stroke-width="3"/></svg>',
            // Pintail Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23bcaaa4"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%234e342e"/><circle cx="78" cy="35" r="2" fill="black"/><path d="M85 40l12-2-2 6z" fill="%23455a64"/><path d="M10 60l-15-5 15 5z" fill="none" stroke="%234e342e" stroke-width="2"/></svg>',
            // Shoveler Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%235d4037"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%232e7d32"/><circle cx="78" cy="35" r="3" fill="yellow"/><path d="M85 38l15 1-2 8-13-1z" fill="%23212121"/><path d="M30 65h20" fill="none" stroke="%23d84315" stroke-width="5"/></svg>',
            // Mandarin Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23ff9800"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%239c27b0"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M60 20l-5-10 10 5z" fill="%23e91e63"/></svg>',
            // Canvasback Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="white"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23bf360c"/><circle cx="78" cy="35" r="3" fill="red"/><path d="M85 40l12-3-3 8z" fill="black"/><path d="M15 55l10 10" stroke="black" stroke-width="1"/></svg>',
            // Ruddy Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23a1887f"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="black"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%2303a9f4"/><path d="M10 50l-10-10 10 5z" fill="%23a1887f"/></svg>',
            // Eider Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="white"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="white"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%239ccc65"/><path d="M20 70h40" stroke="black" stroke-width="10"/></svg>',
            // White Pekin Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="white"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="white"/><circle cx="78" cy="35" r="4" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23ff9800"/></svg>',
            // Indian Runner Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M40 80c0-10 5-30 20-30s20 20 20 30c0 10-5 15-20 15s-20-5-20-15z" fill="%23d7ccc8"/><path d="M55 45c0-10 5-20 15-20s15 10 15 20" fill="%23d7ccc8"/><circle cx="78" cy="30" r="3" fill="black"/><path d="M85 35l12-3-3 8z" fill="%23f60"/></svg>',
            // Black East Indie Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="black"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="black"/><circle cx="78" cy="35" r="3" fill="%23004d40"/><path d="M85 40l12-3-3 8z" fill="%23212121"/></svg>',
            // Cayuga Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23002f2f"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23002f2f"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="black"/><path d="M20 50c10-5 20-5 30 0" fill="none" stroke="%23004d40" stroke-width="5"/></svg>',
            // Muscovy Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="black"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="black"/><circle cx="78" cy="35" r="5" fill="red"/><path d="M85 40l12-3-3 8z" fill="%23212121"/><path d="M20 60h20" stroke="white" stroke-width="5"/></svg>',
            // Grey Call Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M20 65c0-12 12-20 28-20s28 8 28 20-12 20-28 20-28-8-28-20z" fill="%239e9e9e"/><path d="M50 50c0-8 6-15 14-15s14 7 14 15" fill="%239e9e9e"/><circle cx="72" cy="45" r="3" fill="black"/><path d="M78 50l10-2-2 6z" fill="%23f60"/></svg>',
            // Blue Swedish Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23455a64"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23455a64"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M45 55l10 15 10-15" fill="white"/></svg>',
            // Buff Orpington Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23edc9af"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%23edc9af"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/></svg>',
            // Silver Appleyard Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%23e0e0e0"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%235d4037"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="%23f60"/><path d="M20 60c5 5 15 5 20 0" fill="none" stroke="%23757575" stroke-width="2"/></svg>',
            // Harlequin Duck
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M10 60c0-15 15-25 35-25s35 10 35 25c0 15-15 25-35 25s-35-10-35-25z" fill="%2337474f"/><path d="M50 40c0-10 8-18 18-18s18 8 18 18c0 5-2 9-5 12" fill="%2337474f"/><circle cx="78" cy="35" r="3" fill="black"/><path d="M85 40l12-3-3 8z" fill="black"/><path d="M65 30h5v10h-5zM40 55l10 10M30 65l10 10" stroke="white" stroke-width="2"/></svg>'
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
