import secrets,getpass
from werkzeug.security import generate_password_hash
for key in ['SECRET_KEY','INTERNAL_SECRET','BRIDGE_SECRET']:print(key+'='+secrets.token_hex(32))
print("ADMIN_PASSWORD_HASH='"+generate_password_hash(getpass.getpass('Senha administrativa: '))+"'")
