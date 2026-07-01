export default function MapLoader() {
    return (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90">
            <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-xl bg-gray-100 p-6 shadow-lg">
                <div className="h-24 w-full animate-pulse rounded-2xl bg-gray-200" />
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-gray-500 text-sm">Loading Hyderabad safety map...</p>
                </div>
            </div>
        </div>
    );
}
