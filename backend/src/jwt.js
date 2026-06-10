let jwt = require("jsonwebtoken")
let oracledb = require("oracledb")

async function create_access_token(user_id) {
    let token = jwt.sign(
        {
            user_id: user_id
        },

    )
}

