from auth_store import db
if __name__ == '__main__':
    try:
        c = db()
        c.command('ping')
        print('MongoDB connected; database:', c.name)
        print('Collections:', ', '.join(sorted(c.list_collection_names())))
    except Exception:
        print('Connection failed. Check .env, credentials, IP allowlist and MongoDB availability.')
        raise SystemExit(1)
