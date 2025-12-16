// import React from 'react'

// const Notfound = () => {
//     return (
//         <div>not-found</div>
//     )
// }

// export default Notfound


import React from 'react';
// import notFoundImage from './path/to/your/image.jpg'; // Import the image file

const Notfound = () => {
    return (
        // <div>
        <div
            className="flex flex-col items-center text-center"
            style={{marginTop:'-80px'}}
        >
            <img src="\404-1.gif" alt="404 Not Found" />
            <h1>Oops! Page not found</h1>
            {/* <p>The page you're looking for doesn't exist.</p> */}
        </div>
    );
};

export default Notfound;