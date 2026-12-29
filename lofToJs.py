import re

f = open("LanguageOfFlowers.txt", "r", encoding="utf-8")

count = 0
with open('lof.js', 'w') as file:
    # file.write('')
    file.write("let db = new Map([")
    for line in f:
        count = count + 1
        l = line.strip()
        kv = l.split(':')
        if (len(kv) < 2):
            print(f"line {count} :", kv)
            continue
        if (len(kv) > 2):
            print(f"line {count} :", kv)

        key_search = re.sub(r'[^\w\s]', '', kv[0].strip()).lower().replace(' ', '')
        value_search = re.sub(r'[^\w\s]', '', kv[1].strip()).lower().replace(' ', '')
        file.write(f"[{count},[\"{key_search}\",\"{value_search}\",\"{kv[0].strip()}\",\"{kv[1].strip()}\"]],")
    file.write("]);")
    file.close()

f.close()
