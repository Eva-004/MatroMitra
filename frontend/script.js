function showsidebar(){
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.style.display = 'flex';
}
function hidesidebar(){
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.style.display = 'none';
}


function getGuideImage(picPath) {
    if (!picPath) return 'default-avatar.png';
    
    picPath = picPath.replace(/\\/g, '/');
   
    if (!picPath.startsWith('uploads/')) {
        picPath = 'uploads/' + picPath;
    }
    return `http://localhost:5000/${picPath}`;
}


const guideProfileModal = document.getElementById("guideProfileModal");
const closeGuideProfileModal = document.getElementById("closeGuideProfileModal");
const guideProfileForm = document.getElementById("guideProfileForm");
const profilePicDisplay = document.getElementById("profilePicDisplay");
const profilePicInput = document.getElementById("profilePicInput");
const profileLoading = document.getElementById("profileLoading");
const goToHomeBtn = document.getElementById("goToHomeBtn");


let currentGuideId = localStorage.getItem('currentGuideId');

const registerModal = document.getElementById("registerChoiceModal");


const userForm = document.getElementById("userRegisterForm");
const closeUserBtn = document.getElementById("closeUserRegister");


const guideForm = document.getElementById("guideRegisterForm");
const closeGuideBtn = document.getElementById("closeGuideRegister");


function updateUI(isLoggedIn, userType, guideId = null) {
    
    document.querySelectorAll(".loginBtn, .registerbtn").forEach(el => el.style.display = isLoggedIn ? "none" : "block");

    
    document.querySelectorAll(".logoutBtn, .profileLink").forEach(el => el.style.display = "none");

    if (isLoggedIn) {
       
        document.querySelectorAll(".logoutBtn").forEach(el => el.style.display = "block");

        
        if (userType === "guide") {
            currentGuideId = guideId;
            document.querySelectorAll(".profileLink").forEach(el => el.style.display = "block");
             document.getElementById("modulesSection").classList.remove("active"); 
        } else {
            currentGuideId = null;
            document.getElementById("modulesSection").classList.add("active"); 
        }
    } else {
        
        document.getElementById("modulesSection").classList.remove("active"); 
        currentGuideId = null;
    }
}


document.addEventListener('DOMContentLoaded', () => {
    const storedType = localStorage.getItem('userType');
    const storedGuideId = localStorage.getItem('currentGuideId');
    if (storedType) {
       
        updateUI(true, storedType, storedGuideId);
    } else {
        
        updateUI(false, null);
    }
});

document.querySelectorAll(".registerbtn").forEach(btn => {
    btn.addEventListener("click", () => {
        registerModal.style.display = "flex";
    });
});


function openRegisterForm(type) {
    registerModal.style.display = "none";

    if(type === "user") {
        userForm.style.display = "block";
    } else if(type === "guide") {
        guideForm.style.display = "block";
    }
}
window.openRegisterForm = openRegisterForm; 


closeUserBtn.addEventListener("click", () => {
    userForm.style.display = "none";
});

closeGuideBtn.addEventListener("click", () => {
    guideForm.style.display = "none";
});
const closeRegisterChoice = document.getElementById("closeRegisterChoice");
closeRegisterChoice.addEventListener("click", () => {
    document.getElementById("registerChoiceModal").style.display = "none";
});


document.getElementById("userRegister").addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
        name: document.getElementById("fullname").value,
        email: document.getElementById("regemail").value,
        password: document.getElementById("regpass").value
    };

    try {
        const res = await fetch("http://localhost:5000/api/register/user", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        const result = await res.json();
        if(res.ok) {
            alert("User registration successful!");
            userForm.style.display = "none";
        } else {
            alert(result.message || "Registration failed");
        }
    } catch(err) {
        console.error(err);
        alert("Server error");
    }
});

document.getElementById("guideRegister").addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
        name: document.getElementById("guideFullname").value,
        email: document.getElementById("guideEmail").value,
        password: document.getElementById("guidePass").value,
        phone: document.getElementById("guidePhone").value,
        location: document.getElementById("location").value,    
        nid: document.getElementById("nid").value,                
        dob: document.getElementById("dob").value,                
        gender: document.getElementById("gender").value,        
        nationality: document.getElementById("nationality").value 
    };

    try {
        const res = await fetch("http://localhost:5000/api/register/guide", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });

        const result = await res.json();
        if(res.ok){
            alert("Guide registration successful!");
            guideForm.style.display = "none";
        } else {
            alert(result.message || "Registration failed");
        }
    } catch(err) {
        console.error(err);
        alert("Server error");
    }
});


document.getElementById("toLogin").addEventListener("click", () => {
    userForm.style.display = "none";  
    loginForm.style.display = "block"; 
});


document.getElementById("toLoginGuide").addEventListener("click", () => {
    guideForm.style.display = "none"; 
    loginForm.style.display = "block";
});


const loginForm = document.getElementById("loginForm");
const closeLoginBtn = document.getElementById("closeLogin");


document.querySelectorAll(".loginBtn").forEach(btn => {
    btn.addEventListener("click", () => {
        loginForm.style.display = "block";
    });
});


closeLoginBtn.addEventListener("click", () => {
    loginForm.style.display = "none";
});


document.getElementById("toRegister").addEventListener("click", () => {
    loginForm.style.display = "none";
    registerModal.style.display = "flex";
});


document.getElementById("loginSubmit").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPass").value;

    try {
        const res = await fetch("http://localhost:5000/api/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ email, password })
        });

        const result = await res.json();

        if(res.ok) {
            alert("Login successful!");

            loginForm.style.display = "none";

            
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userType', result.type);
            
            if (result.type === 'guide') {
                 localStorage.setItem('currentGuideId', result.id);
            } else {
                 localStorage.removeItem('currentGuideId'); 
            }
            
            
            updateUI(true, result.type, result.id);

        } else {
            alert(result.message || "Login failed");
        }

    } catch(err) {
        console.error(err);
        alert("Server error");
    }
});


document.querySelectorAll(".logoutBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userType');
        localStorage.removeItem('currentGuideId');
        
        
        updateUI(false, null);

        alert("Logged out!");
    });
});

function findNearby(type) {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser!");
        return;
    }

    navigator.geolocation.getCurrentPosition(success, error);

    function success(position) {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

       
        const mapUrl = `https://www.google.com/maps/search/${type}/@${lat},${lon},15z`;

       
        window.open(mapUrl, "_blank");
    }

    function error() {
        alert("Unable to access your location! Please allow location access.");
    }
}

const emModal = document.getElementById('emModal');
const emClose = document.getElementById('closeEmModal');
const emList = document.getElementById('emList');


function openEmergencyModal() {
    if (!emModal) return;
    emModal.style.display = 'flex';
    fetchEmergencyContacts(); 
}


function closeEmergencyModal() {
    if (!emModal) return;
    emModal.style.display = 'none';
}


async function fetchEmergencyContacts() {
    if (!emList) return;
    emList.innerHTML = '<p>Loading...</p>';

    try {
        
        const res = await fetch('http://localhost:5000/api/emergency');
        if (!res.ok) throw new Error(`Network response was not ok: ${res.status}`);

        const result = await res.json();

        if (!result.ok || !Array.isArray(result.data) || result.data.length === 0) {
            emList.innerHTML = '<p>No emergency contacts found.</p>';
            return;
        }

        
        emList.innerHTML = '';
        result.data.forEach(contact => {
            const div = document.createElement('div');
            div.className = 'em-contact';
            div.innerHTML = `
                <p><strong>${contact.name}</strong> (${contact.type})<br>${contact.phone}</p>
                <button onclick="window.location='tel:${contact.phone}'">Call</button>
            `;
            emList.appendChild(div);
        });

    } catch (err) {
        console.error('Fetch error:', err);
        emList.innerHTML = '<p>Error fetching emergency contacts. Please check your server.</p>';
    }
}

if (emClose) {
    emClose.addEventListener('click', closeEmergencyModal);
}

if (emModal) {
    emModal.addEventListener('click', (e) => {
        if (e.target === emModal) closeEmergencyModal();
    });
}


const safetyCard = document.querySelector('.module-card.safety-card');
if (safetyCard) {
    safetyCard.addEventListener('click', (e) => {
        e.preventDefault();
        openEmergencyModal();
    });
}

const guideModal = document.getElementById("guidePlaceModal");
const closeGuideBttn = document.getElementById("closeGuidePlaceModal");
const searchPlaceBtn = document.getElementById("searchPlaceBtn");
const searchInput = document.getElementById("placeSearchInput");
const resultsDiv = document.getElementById("guideResults");


function openGuidePage() {
    guideModal.style.display = "block";
}

closeGuideBttn.onclick = function() {
    guideModal.style.display = "none";
}

window.onclick = function(event) {
    if (event.target == guideModal) {
        guideModal.style.display = "none";
    }
}


searchPlaceBtn.onclick = async function() {
    const selectedPlace = searchInput.value;
    const resultsDiv = document.getElementById("guideResults");

    if (selectedPlace) {
       
        resultsDiv.innerHTML = `<p style="text-align:center; padding: 20px;">
                                        Searching for guides in <strong>"${selectedPlace}"</strong>...
                                    </p>`;
        
        try {
           
            const res = await fetch(`http://localhost:5000/api/guides/search?location=${encodeURIComponent(selectedPlace)}`);
            
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }

            const result = await res.json(); 

            if(result.ok) {
               
                displayGuideResults(result.data);
            } else {
                 resultsDiv.innerHTML = `<p style="text-align:center; color:red; padding: 20px;">
                                         Error: ${result.message || 'Failed to fetch data from server.'}
                                     </p>`;
            }
            
        } catch(error) {
            console.error('Error fetching guides:', error);
            resultsDiv.innerHTML = `<p style="text-align:center; color:red; padding: 20px;">
                                         Sorry, something went wrong while searching. Check console for details.
                                     </p>`;
        }

    } else {
        resultsDiv.innerHTML = `<p style="text-align:center; color:#888; padding: 20px;">
                                         Please type a place name.
                                     </p>`;
    }
}

function displayGuideResults(guides) {
    const resultsDiv = document.getElementById("guideResults");
    
    
    resultsDiv.innerHTML = "";

    if (guides.length === 0) {
        resultsDiv.innerHTML = `<p style="text-align:center; color:#555; padding: 20px;">
                                         No guides found for this location.
                                     </p>`;
        return;
    }

    
    guides.forEach(guide => {
        
        const profilePic = getGuideImage(guide.profile_pic);

        
        
        const availabilityText = guide.is_available === 1 ? 'Available' : 'Not Available';
        const availabilityClass = guide.is_available === 1 ? 'available' : 'unavailable';

const guideCardHTML = `
    <div class="guide-result-card">
        <img src="${profilePic}" alt="${guide.name}" class="guide-pic">
        <div class="guide-info">
            <h4>${guide.name}</h4>
            <p><strong>Location:</strong> ${guide.location}</p>
            <p><strong>Fee:</strong> ${guide.fee_per_hr ? guide.fee_per_hr : 'N/A'} BDT/hr</p>
            <p><strong>Phone:</strong> <a href="tel:${guide.phone}">${guide.phone}</a></p>
        </div>
        <div class="guide-status">
            <span class="${availabilityClass}">${availabilityText}</span>
            <div class="guide-actions">
                <button class="book-btn" onclick="handleBooking('${guide.id}', '${guide.name}')">Book Now</button>
            </div>
        </div>
    </div>
`;
        
        resultsDiv.innerHTML += guideCardHTML;
    });
    
}


function handleBooking(guideId, guideName) {
    alert(`Booking initiated for Guide: ${guideName} (ID: ${guideId}).`);

}

window.handleBooking = handleBooking; 

document.querySelectorAll(".profileLink").forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        
        const guideIdFromStorage = localStorage.getItem('currentGuideId');
        if (!guideIdFromStorage) {
            alert("Please login as a Guide first.");
            return;
        }
        openGuideProfile();
    });
});

async function openGuideProfile() {
    const guideIdFromStorage = localStorage.getItem('currentGuideId');
    if (!guideIdFromStorage) {
         alert("Please login as a Guide first.");
         return;
    }

    guideProfileModal.style.display = "flex";
    profileLoading.style.display = "block";
    guideProfileForm.style.display = "none";
    
    try {
     
        const res = await fetch(`http://localhost:5000/api/guide/profile/${guideIdFromStorage}`);
        const result = await res.json();

        if(result.ok) {
            displayProfileData(result.data);
        } else {
            alert(result.message || "Failed to load profile.");
        }
    } catch(err) {
        console.error("Profile Load Error:", err);
        alert("Server error loading profile.");
    } finally {
        profileLoading.style.display = "none";
    }
}

function displayProfileData(data) {
    document.getElementById("profileName").textContent = data.name;
    document.getElementById("profileEmail").textContent = data.email;
    document.getElementById("profilePhone").textContent = data.phone;
    document.getElementById("profileLocation").textContent = data.location;
    document.getElementById("profileNID").textContent = data.nid;
    
    document.getElementById("editFee").value = data.fee_per_hr || 0;
    document.getElementById("editAvailable").value = data.is_available;
    
    profilePicDisplay.src = getGuideImage(data.profile_pic);

    
    guideProfileForm.style.display = "block";
}

guideProfileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const fee = document.getElementById("editFee").value;
    const available = document.getElementById("editAvailable").value;
    const picFile = profilePicInput.files[0];
    
    const formData = new FormData();
    formData.append('fee_per_hr', parseFloat(fee));
    formData.append('is_available', parseInt(available));

    if (picFile) {
        formData.append('profile_pic', picFile);
    } 
    
    const currentPath = profilePicDisplay.src.replace('http://localhost:5000/', '');
    if (!picFile && currentPath !== 'default-avatar.png') {
         formData.append('current_profile_pic', currentPath); 
    }

    try {
        const res = await fetch(`http://localhost:5000/api/guide/profile/${currentGuideId}`, {
            method: "PUT",
            body: formData 
        });

        const result = await res.json();
        if(res.ok) {
            alert("Profile updated successfully!");
          
            if (result.new_pic_url) {
                profilePicDisplay.src = result.new_pic_url;
            }
            guideProfileModal.style.display = "none";

        } else {
            alert(result.message || "Update failed.");
        }
    } catch(err) {
        console.error("Profile Update Error:", err);
        alert("Server error during update.");
    }
});

closeGuideProfileModal.onclick = function() {
    guideProfileModal.style.display = "none";
}

goToHomeBtn.onclick = function() {
    guideProfileModal.style.display = "none";
}