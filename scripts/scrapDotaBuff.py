from bs4 import BeautifulSoup
import requests
import json
import time
import random
import re
import os

# ---------------------------------------------------------
# 1. DATA PREPARATION
# ---------------------------------------------------------

raw_hero_list = """
Anti-Mage	1	2010-11-01	▼	2004-03-01	2.60	
Axe	2	2010-11-01	▼	2005-03-01	6.00	
Crystal Maiden	3	2010-11-01	▼	2004-02-03	0.60	
Dazzle	4	2010-11-01	▼	2005-03-01	6.00	
Drow Ranger	5	2010-11-01	▼	2004-02-03	0.60	
Earthshaker	6	2010-11-01	▼	2005-03-01	6.00	
Lich	7	2010-11-01	▼	2004-02-03	0.60	
Lina	8	2010-11-01	▼	2004-02-03	0.60	
Lion	9	2010-11-01	▼	2004-02-03	0.60	
Mirana	10	2010-11-01	▼	2006-10-27	6.38	
Morphling	11	2010-11-01	▼	2004-04-23	4.10	
Necrophos	12	2010-11-01	▼	2004-10-22	2.60	
Puck	13	2010-11-01	▼	2007-08-24	6.47	
Pudge	14	2010-11-01	▼	2004-04-30	5.10	
Razor	15	2010-11-01	▼	2004-02-03	0.60	
Sand King	16	2010-11-01	▼	2004-10-22	5.76	
Shadow Shaman	17	2010-11-01	▼	2004-10-22	0.60	
Storm Spirit	18	2010-11-01	▼	2007-06-10	6.44	
Sven	19	2010-11-01	▼	2004-02-03	0.60	
Tidehunter	20	2010-11-01	▼	2004-10-11	5.74	
Vengeful Spirit	21	2010-11-01	▼	2004-02-03	0.60	
Windranger	22	2010-11-01	▼	2008-10-07	6.55	
Witch Doctor	23	2010-11-01	▼	2006-02-24	6.28	
Zeus	24	2010-11-01	78 Days	2004-02-08	4.0beta2	
Slardar	25	2011-01-18	25 Days	2004-02-03	0.60	
Enigma	26	2011-02-12	7 Days	2005-03-01	6.00	
Faceless Void	27	2011-02-19	▼	2004-02-03	0.60	
Tiny	28	2011-02-19	▼	2005-03-01	0.60	
Viper	29	2011-02-19	49 Days	2004-02-03	0.60	
Venomancer	30	2011-04-09	11 Days	2004-02-03	0.60	
Clockwerk	31	2011-04-20	▼	2008-07-10	6.53	
Nature's Prophet	32	2011-04-20	10 Days	2004-03-01	0.60	
Dark Seer	33	2011-04-30	▼	2007-06-10	6.44	
Sniper	34	2011-04-30	20 Days	2004-03-01	2.60	
Beastmaster	35	2011-05-20	▼	2006-04-11	6.30	
Pugna	36	2011-05-20	6 Days	2004-02-03	5.62	
Enchantress	37	2011-05-26	▼	2005-03-01	6.00	
Leshrac	38	2011-05-26	▼	2004-04-08	4.0beta2	
Shadow Fiend	39	2011-05-26	7 Days	2005-03-01	6.00	
Tinker	40	2011-06-02	8 Days	2004-10-22	5.76	
Weaver	41	2011-06-10	1 Days	2005-03-01	6.00	
Night Stalker	42	2011-06-11	6 Days	2004-04-30	5.10	
Ancient Apparition	43	2011-06-17	▼	2009-12-23	6.65	
Spectre	44	2011-06-17	7 Days	2006-02-24	6.28	
Doom	45	2011-06-24	7 Days	2004-02-03	0.60	
Chen	50	2011-07-01	91 Days	2004-02-03	0.60	
Juggernaut	46	2011-09-30	6 Days	2004-04-08	4.0beta2	
Bloodseeker	47	2011-10-06	▼	2005-03-01	6.00	
Kunkka	49	2011-10-06	7 Days	2008-10-07	6.55	
Riki	48	2011-10-13	7 Days	2004-02-03	0.60	
Queen of Pain	51	2011-10-20	▼	2004-02-03	0.60	
Wraith King	52	2011-10-20	▼	2004-02-03	0.60	
Broodmother	53	2011-10-20	7 Days	2004-09-18	5.62	
Huskar	54	2011-10-27	▼	2007-06-10	6.44	
Jakiro	55	2011-10-27	▼	2006-04-11	6.30	
Batrider	56	2011-10-27	7 Days	2009-06-10	6.60	
Omniknight	57	2011-11-03	▼	2004-03-01	2.60	
Dragon Knight	58	2011-11-03	8 Days	2004-03-01	2.60	
Warlock	59	2011-11-11	7 Days	2006-08-25	6.36	
Alchemist	60	2011-11-18	14 Days	2006-08-25	6.36	
Lifestealer	61	2011-12-02	6 Days	2004-04-08	4.0beta2	
Death Prophet	62	2011-12-08	8 Days	2004-02-03	0.60	
Ursa	63	2011-12-16	5 Days	2004-10-15	5.75	
Bounty Hunter	64	2011-12-21	22 Days	2004-04-08	4.0beta2	
Silencer	65	2012-01-12	▼	2004-02-03	0.60	
Spirit Breaker	66	2012-01-12	7 Days	2005-05-04	6.07	
Invoker	67	2012-01-19	7 Days	2005-06-06	6.10	
Clinkz	68	2012-01-26	21 Days	2004-03-01	2.60	
Outworld Destroyer	69	2012-02-16	14 Days	2006-04-11	6.30	
Bane	70	2012-03-01	14 Days	2004-10-15	5.75	
Shadow Demon	71	2012-03-15	7 Days	2010-07-26	6.68	
Lycan	72	2012-03-22	6 Days	2004-03-01	2.60	
Lone Druid	73	2012-03-28	22 Days	2004-09-18	5.62	
Brewmaster	74	2012-04-19	14 Days	2004-04-30	5.10	
Phantom Lancer	75	2012-05-03	14 Days	2005-03-01	6.00	
Treant Protector	76	2012-05-17	7 Days	2004-09-23	5.65	
Ogre Magi	77	2012-05-24	18 Days	2004-10-22	5.76	
Gyrocopter	78	2012-06-11	▼	2010-07-26	6.68	
Chaos Knight	79	2012-06-11	▼	2004-03-01	2.60	
Phantom Assassin	80	2012-06-11	9 Days	2004-03-01	2.60	
Rubick	81	2012-06-20	8 Days	2011-04-27	6.72	
Luna	82	2012-06-28	▼	2004-03-01	2.60	
Io	83	2012-06-28	7 Days	2010-07-24	6.68	
Undying	84	2012-07-05	▼	2007-06-10	6.44	
Disruptor	85	2012-07-05	7 Days	2007-07-26	6.68	
Templar Assassin	86	2012-07-12	7 Days	2007-06-10	6.44	
Naga Siren	87	2012-07-19	7 Days	2004-04-08	4.0beta2	
Nyx Assassin	88	2012-07-26	▼	2004-02-03	0.60	
Keeper of the Light	89	2012-07-26	▼	2004-10-22	5.76	
Visage	90	2012-07-26	57 Days	2004-02-03	0.60	
Meepo	91	2012-09-21	13 Days	2007-01-02	6.39	
Magnus	92	2012-10-04	21 Days	2004-02-23	0.60	
Centaur Warrunner	93	2012-10-25	21 Days	2004-06-06	5.53	
Slark	94	2012-11-15	28 Days	2009-12-23	6.65	
Timbersaw	95	2012-12-13	28 Days	2011-12-24	6.73	
Medusa	96	2013-01-10	14 Days	2004-03-23	3.0b	
Troll Warlord	97	2013-01-24	21 Days	2004-05-06	5.40	
Tusk	98	2013-02-14	42 Days	2010-12-24	6.70	
Bristleback	99	2013-03-28	22 Days	2005-05-04	6.07	
Skywrath Mage	100	2013-04-19	13 Days	2011-12-24	6.73	
Elder Titan	101	2013-05-02	71 Days	2009-06-10	6.60	
Abaddon	102	2013-07-12	125 Days	2005-11-04	6.20	
Ember Spirit	103	2013-11-14	▼	2011-12-24	6.73	
Earth Spirit	104	2013-11-14	28 Days	2013-05-30	6.78	
Legion Commander	105	2013-12-12	48 Days	2011-12-24	6.73	
Phoenix	106	2014-01-29	▼	2010-12-24	6.70	
Terrorblade	107	2014-01-29	218 Days	2004-02-20	2.00	
Techies	108	2014-09-04	161 Days	2004-04-08	4.0beta10	
Oracle	109	2015-02-12	▼	2013-05-30	6.78	
Winter Wyvern	110	2015-02-12	307 Days	2012-09-29	6.75	
Arc Warden	111	2015-12-16	251 Days	2012-09-29	6.75	
Underlord	112	2016-08-23	111 Days	2007-06-10	6.44	
Monkey King	113	2016-12-12	323 Days	N/A	7.00	
Dark Willow	114	2017-10-31	▼	N/A	7.07	
Pangolier	115	2017-10-31	297 Days	N/A	7.07	
Grimstroke	116	2018-08-24	193 Days	N/A	7.19	
Mars	117	2019-03-05	266 Days	N/A	7.21d	
Snapfire	118	2019-11-26	▼	N/A	7.23	
Void Spirit	119	2019-11-26	387 Days	N/A	7.23	
Hoodwink	120	2020-12-17	113 Days	N/A	7.28	
Dawnbreaker	121	2021-04-09	202 Days	N/A	7.29	
Marci	122	2021-10-28	118 Days	N/A	7.30e	
Primal Beast	123	2022-02-23	376 Days	N/A	7.31	
Muerta	124	2023-03-06	535 Days	N/A	7.32e	
Ringmaster	131	2024-08-22	77 Days	N/A	7.37b	
Kez	126	2024-11-07	403 Days	N/A	7.37d	
Largo	127	2025-12-15	▼	N/A	7.40
"""

def extract_hero_names(raw_data):
    """
    Parses the raw text list. 
    Assumes format: Hero Name [tab/space] ID [tab/space] Date ...
    """
    heroes = []
    lines = raw_data.strip().split('\n')
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        # Regex explanation:
        # ^(.*?)\s+  -> Capture everything at start until the first whitespace sequence...
        # (?=\d)     -> ...that is followed immediately by a digit (the ID)
        # We use this because names have spaces "Dark Seer", but ID is always a number.
        match = re.match(r"^(.*?)\s+\d+", line)
        if match:
            heroes.append(match.group(1).strip())
        else:
            print(f"Warning: Could not parse line: {line}")
    return heroes

def slugify_hero_name(name):
    """
    Converts 'Nature's Prophet' -> 'natures-prophet'
    Converts 'Anti-Mage' -> 'anti-mage'
    """
    # Lowercase
    slug = name.lower()
    # Remove apostrophes
    slug = slug.replace("'", "")
    # Replace spaces with hyphens
    slug = slug.replace(" ", "-")
    return slug

# ---------------------------------------------------------
# 2. SCRAPING FUNCTIONS
# ---------------------------------------------------------

def fetch_dotabuff_html(hero_slug):
    url = f"https://www.dotabuff.com/heroes/{hero_slug}/items?date=year"
    
    # Update Referer to look dynamic
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
        'Referer': 'https://www.dotabuff.com/heroes', 
        'Upgrade-Insecure-Requests': '1',
        'sec-ch-ua': '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
    }

    try:
        print(f"Fetching: {url}")
        
        session = requests.Session()
        session.headers.update(headers)
        
        response = session.get(url)

        if response.status_code == 403:
            print(f"Error 403: Bot detected on {hero_slug}. Stopping temporarily.")
            return None
        elif response.status_code == 429:
            print(f"Error 429: Rate limited on {hero_slug}.")
            return None
        elif response.status_code == 404:
            print(f"Error 404: Page not found for {hero_slug}. Skipping.")
            return None
            
        response.raise_for_status()
        return response.text

    except Exception as err:
        print(f"Request failed for {hero_slug}: {err}")
        return None

def parse_dotabuff_items(html_content):
    soup = BeautifulSoup(html_content, 'html.parser')
    table = soup.find('table', class_='sortable')
    
    if not table:
        print("Warning: No stats table found (possible empty data or layout change).")
        return []

    rows = table.find('tbody').find_all('tr')
    items_list = []

    for row in rows:
        name_cell = row.find('td', class_='cell-xlarge')
        if not name_cell:
            continue
            
        item_name = name_cell.text.strip()

        # Stop if we hit recipes
        if "recipe" in item_name.lower():
            break

        link_attr = row.get('data-link-to')
        item_id = link_attr.split('/')[-1] if link_attr else ""

        cells = row.find_all('td')
        win_rate = 0.0
        
        # Win rate is usually index 3 (4th column)
        if len(cells) >= 4:
            win_rate_val = cells[3].get('data-value')
            if win_rate_val:
                win_rate = float(win_rate_val)

        items_list.append({
            "id": item_id,
            "name": item_name,
            "winRate": win_rate
        })

    return items_list

# ---------------------------------------------------------
# 3. MAIN EXECUTION
# ---------------------------------------------------------

if __name__ == "__main__":
    # Create an output directory to keep things clean
    output_dir = "hero_items_json"
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    # 1. Get List of Heroes
    hero_names = extract_hero_names(raw_hero_list)
    total_heroes = len(hero_names)
    print(f"Found {total_heroes} heroes to process.")

    # 2. Loop through them
    for index, hero_name in enumerate(hero_names, 1):
        hero_slug = slugify_hero_name(hero_name)
        
        print(f"\n--- [{index}/{total_heroes}] Processing: {hero_name} ({hero_slug}) ---")
        
        # Fetch
        html = fetch_dotabuff_html(hero_slug)
        
        if html:
            # Parse
            items_data = parse_dotabuff_items(html)
            
            if items_data:
                # Save
                filename = f"{output_dir}/{hero_slug}_items.json"
                with open(filename, "w", encoding="utf-8") as f:
                    json.dump(items_data, f, indent=4)
                print(f"Saved {len(items_data)} items to {filename}")
            else:
                print("No items parsed (or page was empty).")
        else:
            print("Skipping save due to fetch error.")

        # 3. Random Sleep (1 to 5 seconds)
        sleep_time = random.uniform(1, 5)
        print(f"Sleeping for {sleep_time:.2f} seconds...")
        time.sleep(sleep_time)
        
    print("\nJob Complete!")