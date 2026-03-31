/*
* make hash
*/

const sha1 = require('sha1');
const moment = require('moment');

class MakeHash {
  constructor({
    queryData,
    formData,
    payload,
  }) {
    this.queryItems = MakeHash.parseData(queryData);
    this.formItems = MakeHash.parseData(formData);
    this.payload = payload;
    if (!this.payload) {
      throw new Error('payload is required');
    }
  }

  static parseData(obj) {
    const items = [];
    if (obj) {
      Object.keys(obj).forEach((key) => {
        items.push({
          name: key,
          value: obj[key],
        });
      });
    }
    return items;
  }

  static sortAscending(items) {
    items.sort((item1, item2) => {
      if (item1.name > item2.name) {
        return 1;
      }
      if (item1.name < item2.name) {
        return -1;
      }
      return 0;
    });
    return items;
  }

  static toQueryString(items) {
    const qs = [];
    items.forEach((item) => {
      qs.push(`${item.name}=${item.value}`)
    });
    return qs.join('&');
  }

  static computeHash(content) {
    const hashBytes = sha1(content, { asBytes: true });
    const hashBuf = new Buffer(hashBytes);
    //const hash = hashBuf.toString('base64');
    const hash = encodeURIComponent(hashBuf.toString('base64'));
    return hash;
  }

  static timestamp() {
    return moment.utc().format('YYYY-MM-DD HH:mm:ss');
  }

  attachTimestamp() {
    const item = {
      name: 'timestamp',
      value: MakeHash.timestamp(),
    };
    if (this.payload === 'form') {
      this.formItems.push(item);
    } else {
      this.queryItems.push(item);
    }
  }

  attachHash(publickey) {
    const clonedQueryItems = JSON.parse(JSON.stringify(this.queryItems));
    const orderedQueryItems = MakeHash.sortAscending(clonedQueryItems);
    //
    const clonedFormItems = JSON.parse(JSON.stringify(this.formItems));
    const orderedFormItems = MakeHash.sortAscending(clonedFormItems);
    //
    const originalParts = [
      MakeHash.toQueryString(orderedQueryItems),
      MakeHash.toQueryString(orderedFormItems),
      publickey,
    ];
    const originalContent = originalParts.filter(x => !!x).join('||');
    const hashContent = MakeHash.computeHash(originalContent);
    //
    const item = {
      name: 'hash',
      value: hashContent,
    };
    if (this.payload === 'form') {
      this.formItems.push(item);
    } else {
      this.queryItems.push(item);
    }
  }

  getQueryString() {
    return MakeHash.toQueryString(this.queryItems);
  }

  getFormData() {
    const data = {};
    this.formItems.forEach((item) => {
      data[item.name] = item.value;
    });
    return data;
  }
}

module.exports = MakeHash;
