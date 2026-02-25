import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, getDoc, collection, query, where, getDocs, updateDoc, increment, addDoc, deleteDoc, serverTimestamp, runTransaction } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

onAuthStateChanged(auth, async (user) => {
    if (user) {
        // Check Role
        const userSnap = await getDoc(doc(db, "users", user.uid));
        if (userSnap.exists() && userSnap.data().role === 'admin') {
            document.getElementById('loading-admin').classList.add('hidden');
            document.getElementById('admin-content').classList.remove('hidden');
            loadAdminStats();
        } else {
            alert("Access Denied");
            window.location.href = "index.html";
        }
    } else {
        window.location.href = "index.html";
    }
});

window.logoutAdmin = () => signOut(auth);

window.showAdminSection = (id) => {
    document.querySelectorAll('#admin-content > section').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    if(id === 'admin-recharge') loadRecharges();
    if(id === 'admin-products') loadAdminProducts();
};

// Stats
async function loadAdminStats() {
    const uSnap = await getDocs(collection(db, "users"));
    document.getElementById('stat-users').innerText = uSnap.size;
    
    const pSnap = await getDocs(query(collection(db, "recharges"), where("status", "==", "Pending")));
    document.getElementById('stat-pending').innerText = pSnap.size;
}

// Recharges
async function loadRecharges() {
    const q = query(collection(db, "recharges"), where("status", "==", "Pending"));
    const snap = await getDocs(q);
    const div = document.getElementById('recharge-list');
    div.innerHTML = '';
    
    if(snap.empty) div.innerHTML = "<p>No pending requests.</p>";

    snap.forEach(doc => {
        const d = doc.data();
        div.innerHTML += `
            <div class="stat-card" style="text-align: left; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <p><strong>User:</strong> ${d.userName}</p>
                    <p><strong>Amount:</strong> NPR ${d.amount}</p>
                    <button class="btn" onclick="viewImage('${d.screenshot}')">View Receipt</button>
                </div>
                <div>
                    <button class="btn btn-primary" style="background: var(--success)" onclick="processRecharge('${doc.id}', '${d.userId}', ${d.amount}, 'Approved')">Approve</button>
                    <button class="btn btn-danger" onclick="processRecharge('${doc.id}', '${d.userId}', ${d.amount}, 'Rejected')">Reject</button>
                </div>
            </div>
        `;
    });
}

window.viewImage = (url) => {
    document.getElementById('modal-img-src').src = url;
    document.getElementById('img-modal').classList.remove('hidden');
};

window.processRecharge = async (rechargeId, userId, amount, status) => {
    if(!confirm(`Are you sure you want to ${status} this?`)) return;

    try {
        await runTransaction(db, async (transaction) => {
            const rRef = doc(db, "recharges", rechargeId);
            const uRef = doc(db, "users", userId);

            transaction.update(rRef, { status: status });
            
            if (status === 'Approved') {
                transaction.update(uRef, { balance: increment(amount) });
            }
        });
        alert("Processed Successfully");
        loadRecharges();
        loadAdminStats();
    } catch (e) {
        alert("Error: " + e.message);
    }
};

// Products
window.addProduct = async () => {
    const platform = document.getElementById('new-prod-platform').value;
    const name = document.getElementById('new-prod-name').value;
    const price = Number(document.getElementById('new-prod-price').value);

    await addDoc(collection(db, "products"), { platform, name, price });
    alert("Product Added");
    loadAdminProducts();
};

async function loadAdminProducts() {
    const snap = await getDocs(collection(db, "products"));
    const div = document.getElementById('admin-prod-list');
    div.innerHTML = '<h3>Current Products</h3>';
    snap.forEach(d => {
        const p = d.data();
        div.innerHTML += `<p>${p.platform} - ${p.name} (NPR ${p.price}) <button onclick="deleteProduct('${d.id}')" style="color:red">Delete</button></p>`;
    });
}

window.deleteProduct = async (id) => {
    if(confirm('Delete product?')) {
        await deleteDoc(doc(db, "products", id));
        loadAdminProducts();
    }
};

// Codes
window.addCode = async () => {
    const platform = document.getElementById('code-platform').value;
    const amount = Number(document.getElementById('code-amount').value);
    const code = document.getElementById('code-string').value;

    await addDoc(collection(db, "codes"), {
        platform, amount, code, isUsed: false, createdAt: serverTimestamp()
    });
    alert("Code Added to Inventory");
    document.getElementById('code-string').value = '';
};