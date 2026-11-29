import bcrypt from 'bcrypt';
import db from "./db.js";


const createNewUser = async (userName, email, passwordHash) => {
    
    const defaultRole = 'user';
    const query = `
        INSERT INTO users(user_name, email,  password_hash, role_id)
        VALUES
            ($1, $2, $3, (SELECT role_id
            FROM roles
            WHERE role_name = $4 )
        )
        RETURNING user_id;
    `

    const params = [userName, email, passwordHash, defaultRole];

    const result = await 
    db.query(query, params);
    // console.log('Result: ', result);

    if(result.rows.length === 0){
        throw new Error('Fail to create user.')
    }

    if(process.env.ENABLE_SQL_LOGING){
        console.log(`Created user with ID: ${result.rows[0].user_id}`);
    }

    return result.rows;
}


const findUserByEmail = async (email) => {
    const query = `
        SELECT user_id, user_name, email, password_hash, r.role_name
        FROM users u
            JOIN roles r
                ON u.role_id = r.role_id
        WHERE email = $1;
    `;

    const params = [email];

    const result = await db.query(query, params);
    
    if(result.rows.length === 0){
        return null;
    }

    return result.rows[0];

}

const verifyPassword = async (password, passwordHash) => {

    console.log('From the Verify Password Function');

    console.log(password, passwordHash);
    
    const isMatched = await bcrypt.compare(password, passwordHash)

    console.log('Is matched: ', isMatched)
    return isMatched;

}


const authenticateUser = async (eamil, password) => {

    const user = await findUserByEmail(eamil);
    if(!user > 0){
        return null
    }

    const passwordHash = user.password_hash;
    const passwordIsValid = await verifyPassword(password, passwordHash);

    if(!passwordIsValid){
        return null
    }

    delete user.password_hash;

    return user;
}

const getAllUsers = async () => {
    const query = `
        SELECT user_name, email, role_name
        FROM users u
            JOIN roles r
            ON u.role_id = r.role_id;
    `;

    const result = await db.query(query);

    return result.rows;
}



export { createNewUser, authenticateUser, getAllUsers }