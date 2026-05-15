export default function ErrorState({ error }: { error: string }) {
  const isDb = /db_error|MongoServerError|auth/i.test(error);
  return (
    <div className="glass rounded-xl p-5 border-rose-400/30 animate-fadeUp">
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 rounded-md bg-rose-500/20 border border-rose-400/30 flex items-center justify-center text-rose-300">
          !
        </div>
        <div className="flex-1">
          <div className="font-medium text-white">Something went wrong</div>
          <div className="text-sm text-rose-200/90 mt-0.5 break-all">{error}</div>
          {isDb && (
            <div className="text-xs text-white/60 mt-3 leading-relaxed">
              <div className="font-medium text-white/80">Database connection issue</div>
              <ul className="list-disc pl-4 mt-1 space-y-1">
                <li>Open <code className="px-1 bg-white/10 rounded">.env.local</code> and ensure <code className="px-1 bg-white/10 rounded">MONGODB_URI</code> has a real password (no <code>{"<db_password>"}</code> placeholder).</li>
                <li>For Atlas, whitelist your IP in <em>Network Access</em>.</li>
                <li>Or run a local Mongo: <code className="px-1 bg-white/10 rounded">mongodb://localhost:27017</code>.</li>
                <li>Restart <code className="px-1 bg-white/10 rounded">npm run dev</code> after changing env vars.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
