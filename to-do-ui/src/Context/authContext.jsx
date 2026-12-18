import {createContext, useState} from 'react';
import {useNavigate} from 'react-router-dom';

export const AuthContext = createContext(null);

export const AuthProvider = ({children}) => {
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const navigate = useNavigate(); 

    const login = (authToken) => {
        setToken(authToken);
        localStorage.setItem('token', authToken);
        navigate('/dashboard'); 
    };

    const logout = () => {
        setToken(null);
        localStorage.removeItem('token');
        navigate('/login'); 
    };

    return (
        <AuthContext.Provider value={{token, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
};