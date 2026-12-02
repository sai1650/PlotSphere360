import sqlite3
import uuid
import datetime

conn = sqlite3.connect('plotsphere-ai-360/apps/api/plotsphere.db')
c = conn.cursor()

# Update users
c.execute("UPDATE users SET full_name = 'C. Srinivas Rao', phone = '+91 98850 12345' WHERE id = 'usr_owner'")
c.execute("UPDATE users SET full_name = 'K. Vikram & Ananya Reddy', phone = '+91 98490 23456' WHERE id = 'usr_client'")
c.execute("UPDATE users SET full_name = 'C. Venkatesh Rao (Sri Balaji Mega Infra)', phone = '+91 94401 88992' WHERE id = 'usr_builder'")
c.execute("UPDATE users SET full_name = 'Ananya Sharma, IIA', phone = '+91 99490 67890' WHERE id = 'usr_architect'")
c.execute("UPDATE users SET full_name = 'Kavita Reddy, M.Tech', phone = '+91 94901 23456' WHERE id = 'usr_engineer'")
c.execute("UPDATE users SET full_name = 'P. Rajesh Kumar', phone = '+91 98480 11223' WHERE id = 'usr_sales'")
c.execute("UPDATE users SET full_name = 'K. Ramanathan (Telangana Real Estate Authority)', phone = '+91 94400 99887' WHERE id = 'usr_admin'")

# Update organization
c.execute("UPDATE organizations SET name = 'Telangana Prime Developers & Estates', slug = 'telangana-prime' WHERE id = 'org_plotsphere_prime'")

# Update design projects and construction projects
c.execute("UPDATE design_projects SET project_title = 'Reddy Contemporary Eco-Villa' WHERE id = 'prj_vance_residence'")
c.execute("UPDATE construction_projects SET project_title = 'Reddy Villa Construction - Plot #01' WHERE id = 'cprj_vance_01'")
c.execute("UPDATE quotations SET notes = 'Official contracted quotation for Reddy Residence (INR). Validated by Sri Balaji Mega Infra.' WHERE id = 'qtn_vance_01'")

# Update messages
c.execute("DELETE FROM messages WHERE conversation_channel_id = 'chan_vance_builder'")
messages = [
    ('usr_client', 'usr_builder', 'Namaskaram Venkatesh garu! We just approved the quotation for our villa on Plot #01. Can you confirm the delivery timeline for the Italian Statuario marble?'),
    ('usr_builder', 'usr_client', 'Namaste Vikram garu! Congratulations. The marble batch has arrived and is currently staged in our facility. Cutting begins on Monday.'),
    ('usr_client', 'usr_builder', 'Fantastic! Please ensure the living room slab gets moisture tested prior to laying.'),
    ('usr_builder', 'usr_client', 'Absolutely. Engineer Kavita has already scheduled the digital moisture test. We will upload the photographic inspection certificate to your dashboard tracker.')
]

for s, r, m in messages:
    mid = f'msg_{uuid.uuid4().hex[:12]}'
    now = datetime.datetime.utcnow().isoformat()
    c.execute("INSERT INTO messages (id, conversation_channel_id, sender_id, recipient_id, content, is_read, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
              (mid, 'chan_vance_builder', s, r, m, 1, now))

conn.commit()
print("Successfully updated database records with Indian identities!")
c.execute("SELECT id, full_name, phone FROM users")
for row in c.fetchall():
    print(row)
conn.close()
