
const firebaseConfig = {
    apiKey: "AIzaSyCHXhOVxiTCpo2DDL-ZkbbhEwEFHLbPh40",
    authDomain: "burger-7d77d.firebaseapp.com",
    databaseURL: "https://burger-7d77d-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "burger-7d77d",
    storageBucket: "burger-7d77d.appspot.com",
    messagingSenderId: "793480926186",
    appId: "1:793480926186:web:b4ca558cc20f1dc3bd1893"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

document.addEventListener('DOMContentLoaded', async () => {
    const btnOpenModal = document.querySelector('#btnOpenModal');
    const modalBlock = document.querySelector('#modalBlock');
    const closeModal = document.querySelector('#closeModal');
    const questionTitle = document.querySelector('#question');
    const formAnswers = document.querySelector('#formAnswers');
    const prevbutton = document.querySelector('#prev');
    const nextbutton = document.querySelector('#next');
    const submitButton = document.querySelector('#send');

    const response = await fetch('questions.json');
    const questions = await response.json();

    let currentQuestion = 0;
    const userAnswers = questions.map(q => q.type === 'checkbox' ? [] : null);

    const renderQuestion = () => {
        const q = questions[currentQuestion];
        questionTitle.textContent = q.question;
        formAnswers.innerHTML = '';

        if (q.type === 'phone') {
            formAnswers.innerHTML = `<input type="tel" id="phoneInput" placeholder="+380XXXXXXXXX" class="phone-input">`;
        } else {
            q.answers.forEach((item, index) => {
                const inputType = q.type === 'checkbox' ? 'checkbox' : 'radio';
                formAnswers.innerHTML += `
                    <div class="answers-item d-flex flex-column align-items-center m-2">
                        <input type="${inputType}" id="answerItem${currentQuestion}_${index}" 
                               name="answer${currentQuestion}" value="${item.title}" class="d-none">
                        <label for="answerItem${currentQuestion}_${index}" class="d-flex flex-column align-items-center">
                            <img src="${item.url}" class="answerImg" style="width:100px;height:100px;">
                            <span>${item.title}</span>
                        </label>
                    </div>`;
            });
        }

        prevbutton.style.display = currentQuestion === 0 ? 'none' : 'inline-block';
        nextbutton.style.display = currentQuestion < questions.length - 1 ? 'inline-block' : 'none';
        submitButton.classList.toggle(
    'd-none',
    currentQuestion !== questions.length - 1);

        restoreAnswers();
    };

    const saveAnswers = () => {
        const q = questions[currentQuestion];

        if (q.type === 'radio') {
            const checked = document.querySelector(`input[name="answer${currentQuestion}"]:checked`);
            userAnswers[currentQuestion] = checked ? checked.value : null;
        }
        if (q.type === 'checkbox') {
            const checked = [...document.querySelectorAll(`input[name="answer${currentQuestion}"]:checked`)].map(i => i.value);
            userAnswers[currentQuestion] = checked;
        }
        if (q.type === 'phone') {
            const phoneInput = document.querySelector('#phoneInput');
            userAnswers[currentQuestion] = phoneInput.value.trim();
        }
    };

    const restoreAnswers = () => {
        const saved = userAnswers[currentQuestion];
        if (!saved) return;

        if (Array.isArray(saved)) {
            saved.forEach(val => {
                const el = [...document.querySelectorAll(`input[name="answer${currentQuestion}"]`)].find(i => i.value === val);
                if (el) el.checked = true;
            });
        } else if (typeof saved === 'string') {
            const el = [...document.querySelectorAll(`input[name="answer${currentQuestion}"]`)].find(i => i.value === saved);
            if (el) el.checked = true;
        } else {
            const phone = document.querySelector('#phoneInput');
            if (phone) phone.value = saved;
        }
    };

    nextbutton.addEventListener('click', () => {
        saveAnswers();
        currentQuestion++;
        renderQuestion();
    });

    prevbutton.addEventListener('click', () => {
        saveAnswers();
        currentQuestion--;
        renderQuestion();
    });

    submitButton.addEventListener('click', () => {
        saveAnswers();

        const phone = userAnswers[userAnswers.length - 1];
        if (!/^\+?\d{10,13}$/.test(phone)) {
            alert('Введіть коректний номер телефону');
            return;
        }

        const orderData = questions.map((q, i) => ({
            question: q.question,
            answer: userAnswers[i]
        }));

        database.ref('orders').push(orderData)
            .then(() => {
                alert('Замовлення успішно відправлено!');
                modalBlock.classList.remove('d-block');
            })
            .catch(error => {
                console.error('Помилка відправки у Firebase:', error);
                alert('Сталася помилка при відправці. Спробуйте пізніше.');
            });

        console.log('Замовлення:', orderData);
    });

    btnOpenModal.addEventListener('click', () => {
        currentQuestion = 0;
        modalBlock.classList.add('d-block');
        renderQuestion();
    });

    closeModal.addEventListener('click', () => {
        modalBlock.classList.remove('d-block');
    });
});
