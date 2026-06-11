
// this is the utility which helps developer to give a high level async handler 
const asyncHandler = (requestHandler) => {
    return (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err))
    }
}


export { asyncHandler }


// alternative of this 

// const asyncHandlerV2 = (asyncRequest) => {
//     (req, res, next) => {
//         try {
//             await asyncRequest(req, res, next)
//         } catch (error) {
//             res.status(error.status || 500).json({
//                 success: false,
//                 message: error.message
//             })
//         }
//     }
// }
