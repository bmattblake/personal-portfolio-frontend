document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('contactForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        // email validation
        if (!document.getElementById('email').value.includes(".")) {
            alert("Invalid email address. It must include a \".\"")
            return
        }

        if (!document.getElementById('email').value.includes("@")) {
            alert("Invalid email address. It must include a \"@\"")
            return
        }

        
        // api.js exposes the API on grecaptcha
        const captchaResponse = grecaptcha.getResponse();

        if (!captchaResponse) {
            alert("Please complete the CAPTCHA.");
            throw new Error("CAPTCHA not completed");
        }
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            subject: document.getElementById('subject').value,
            body: document.getElementById('message').value,
            answer: "don't spam my API",
            captchaToken: captchaResponse
        };
        
        try {
            const response = await fetch('https://api.blake-tech.com/email', { // https://api.blake-tech.com/email
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            const data = await response.text()
            console.log(data)
            if (response.ok) {
                alert('Message sent successfully!');
                document.getElementById('contactForm').reset();
                grecaptcha.reset();
            // triggers when server sends back a response code other than 200.
            } else {
                alert('Failed to send message. Please try again.');
                console.error(`Error ${response.status}: ${data.message || response.statusText}`);
            }
        // Catch-all error. Read console output for details.
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    });
});