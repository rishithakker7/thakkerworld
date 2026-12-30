function popUp(){
    if (document.forms.namedItem("popUpForm").elements.namedItem("name").value == "") {
        alert("Please provide your name!");
        document.forms.namedItem("popUpForm").elements.namedItem("name").focus();
        return false;
    }
    if (document.forms.namedItem("popUpForm").elements.namedItem("email").value == "") {
        alert("Please provide your email!");
        document.forms.namedItem("popUpForm").elements.namedItem("email").focus();
        return false;
    }
    if (document.forms.namedItem("popUpForm").elements.namedItem("phone").value == "" || isNaN(document.forms.namedItem("popUpForm").elements.namedItem("phone").value) || (document.forms.namedItem("popUpForm").elements.namedItem("phone").value.length < 10)) {
        alert("Please provide a Phone Number in the format 98********.");
        document.forms.namedItem("popUpForm").elements.namedItem("phone").focus();
        return false;
    }
    return (true);
}

function mainForm(){
    if (document.forms.namedItem("contactForm").elements.namedItem("name").value == "") {
        alert("Please provide your name!");
        document.forms.namedItem("contactForm").elements.namedItem("name").focus();
        return false;
    }
    if (document.forms.namedItem("contactForm").elements.namedItem("email").value == "") {
        alert("Please provide your email!");
        document.forms.namedItem("contactForm").elements.namedItem("email").focus();
        return false;
    }
    if (document.forms.namedItem("contactForm").elements.namedItem("phone").value == "" || isNaN(document.forms.namedItem("contactForm").elements.namedItem("phone").value) || (document.forms.namedItem("contactForm").elements.namedItem("phone").value.length < 10)) {
        alert("Please provide a Phone Number in the format 98********.");
        document.forms.namedItem("contactForm").elements.namedItem("phone").focus();
        return false;
    }
    return (true);
}

// popup form
setTimeout(function(){
    let popUpFormModal = new bootstrap.Modal(document.getElementById('popupForm'), {})
popUpFormModal.toggle();
},7000);

function openPopupForm(){
    let popUpFormModal = new bootstrap.Modal(document.getElementById('popupForm'), {})
    popUpFormModal.toggle();
}

// let nav = document.querySelector('nav');
// window.addEventListener('scroll', function(){
//     if(window.scrollY > 0){
//         nav.classList.add('bg-color-1');
//     }
//     else{
//         nav.classList.remove('bg-color-1');
//     }
// })
