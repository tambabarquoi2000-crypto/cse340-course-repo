import bcrypt from 'bcrypt';
import { authenticateUser, createNewUser, getAllUsers } from '../models/user.js';
import { body, validationResult } from 'express-validator';


const validateRegisteration = [
    body('userName')
        .trim()
        .toLowerCase()
        .notEmpty()
        .withMessage('User Name can not be empty.'),
    
    body('email')
        .normalizeEmail()
        .notEmpty()
        .withMessage('Email can not be null'),
    
]

const requireRole = (role) => {
    return (req, res, next) => {
            if(!req.session || !req.session.user){
                req.flash('error', 'You must login to access this page')
               return res.redirect('/login');
            }

            if(req.session.user.role_name != role){
                req.flash('error', 'You do not have permission to access this page.')
               return res.redirect('/');
            }

            next();
        }
}

const showUserRegistrationForm = async (req, res) => {

    const title = 'Sign up';

    res.render('register', { title });
}


const processUserRegistrationForm = async (req, res) => {

    const errorResults = validationResult(req);
    console.log('error', errorResults);

    if(!errorResults.isEmpty()) {
        errorResults.array().forEach(err => {
            req.flash('error', err.msg)
        });

        return res.redirect('/register')
    }

    try {
            const {userName, email, password} = req.body;

            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(password, salt)

            console.log('Password Hash: ', passwordHash);

            const userID = await createNewUser(userName, email, passwordHash, 'user');
            
            res.redirect('/')

        }

    catch (error)
    {
        console.error('Error registering user: ', error);
        req.flash('error', 'Error occured during registration. Please try again later');
        res.redirect('/register');
    }
}


const showLogInForm = async (req, res) =>{
    res.render('login', {title: 'Login'})
}


const processLogInForm = async (req, res) => {
    const { email, password } = req.body;

    
    try{

        const user = await authenticateUser(email, password);


        if(user){

            req.session.user = user;
            req.flash('success', 'Login Successful');

            if(process.env.NODE_ENV === 'development'){
                console.log('User login successful: ', user)
            }

            res.redirect('/dashboard');
        }

        else {
            req.flash('error', 'Invalid email or password');
            res.redirect('/login')
        }
    
    }
    

    catch(error) {
        console.error('An error occur during login', error);
        req.flash('error', 'An error occured during login please try agian.')

        res.redirect('/login')
    }

}


const processLogout = async (req, res) =>{

    if(req.session.user){
        delete req.session.user;
        req.flash('success', 'Logout Successful');

        res.redirect('/login');
    }
    
 
}


const showDashboard = async (req, res) => {

    const { user_name, email } = req.session.user;

    res.render('dashboard', {title: 'Dashboard', userName: user_name, email});
}


const requireLogIn = async (req, res, next) => {

    if(!req.session.user){
        req.flash('error', 'You are not logged in');

        return res.redirect('/login')
    }
    
    next()
}


const showUsersPage = async (req, res) => {

    const users = await getAllUsers();

    res.render('users', { title: 'Users Details Page', users })

}







export { 
        showUserRegistrationForm, 
        processUserRegistrationForm, 
        validateRegisteration,
        showLogInForm, 
        processLogInForm,
        processLogout,
        requireLogIn,
        showDashboard,
        requireRole,
        showUsersPage
    }