import AuthNavigator from './AuthNavigator'
import AdminNavigator from './AdminNavigator'
import DriverNavigator from './DriverNavigator'
import CompleteProfileNavigator from './CompleteProfileNavigation'
import { useAuth } from '../AuthProvider'

export default function RootNavigator() {
    const { user, authLoading } = useAuth()

    if (authLoading) return null

    if (!user) {
        return <AuthNavigator />
    }

    if (!user.is_complete && user.role === 'admin') {
        return <AdminNavigator />
    } else if (user.is_complete && user.role !== 'admin') {
        return <DriverNavigator />
    } else {
        return <CompleteProfileNavigator />
    }
}