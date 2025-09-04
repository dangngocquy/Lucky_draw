import Logo from '../assets/favicon.ico';

function Loading(){
    return (
       <div className='body__niso'>
         <div className="loading-double-circular">
            <img src={Logo} alt="icon" />
        </div>
       </div>
    );
}
export default Loading;