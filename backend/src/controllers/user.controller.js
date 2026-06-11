import { asyncHandler } from "../utils/asynHandler.js";
import { ApiError } from "../utils/apiError.js"
import { User } from "../models/user.model.js"
import { ApiResponse } from "../utils/apiResponse.js"
import jwt from "jsonwebtoken"

const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId)

        const accessToken = user.generateAccessToken();

        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;

        // no need to validate the data so thats why we do =>{ validateBeforeSave: false }
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken };
    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating access and refresh token")
    }
}

const registerUser = asyncHandler(async (req, res) => {
    // error handling for database update
    // remove the password and refresh token from the response and send the response

    // get the details of the user from frontend
    const { fullname, email, username, password } = req.body;

    // validate the user details, empty or not
    if (
        [fullname, email, username, password].some(
            (field) => field?.trim() === ""
        )
    ) {
        throw new ApiError(statuscode = 400, "All fields are required")
    }

    // if all data done then check wheather user exists or not
    const userexited = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (userexited) {
        throw new ApiError(409, "User with email or username already exists!")
    }

    // if not then just make an entry in the data base
    const user = await User.create({
        fullname,
        username: username.toLowerCase(),
        email,
        password
    })

    const createdUser = await User.findById(user._id).select("-password -refreshToken")

    if (!createdUser) {
        throw new ApiError(500, "User registration failed")
    }

    return res.status(201).json(
        new ApiResponse(
            200,
            "User registered successfully",
            createdUser
        )
    )
})

const loginUser = asyncHandler(async (req, res) => {

    // data from body
    const { email, username, password } = req.body;
    // validate by username and password are there
    if (!username && !email) {
        throw new ApiError(400, "username or email is required")
    }
    //user exist?
    const user = await User.findOne({
        $or: [{ username }, { email }]
    })
    if (!user) {
        throw new ApiError(404, "User does not exist")
    }
    if (!password) {
        throw new ApiError(400, "Password is required");
    }
    // username and password are match?

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(401, "Password not matched")
    }
    console.log("all process done before jwt");


    // generate the referesh and access token
    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

    // send the tokens in the cookies
    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: true
    }

    return res.
        status(200).
        cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken,
                    refreshToken
                },
                "User logged in successfully"
            )
        )

})

const logoutUser = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {
                refreshToken: undefined
            }
        },
        {
            new: true
        }
    )
    const options = {
        httpOnly: true,
        secure: true
    }
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(200, {}, "User logged Out")
        )
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken || req.header("Authorization")?.replace("Bearer ", "")

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token is required")
    }

    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

    const user = await User.findById(decodedToken._id)

    if (!user) {
        throw new ApiError(401, "Invalid refresh token")
    }

    if (user.refreshToken !== incomingRefreshToken) {
        throw new ApiError(401, "Refresh token does not match")
    }

    try {
        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

        const options = {
            httpOnly: true,
            secure: true
        }

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .cookie("refreshToken", refreshToken, options)
            .json(
                new ApiResponse(
                    200,
                    {
                        accessToken,
                        refreshToken
                    },
                    "Access token refreshed successfully"
                )
            )
    } catch (error) {
        throw new ApiError(500, "Something went wrong while refreshing access token")
    }
})

export {
    registerUser, 
    loginUser, 
    logoutUser, 
    refreshAccessToken
}