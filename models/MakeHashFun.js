/*
 node4 不支持class  ，修改成函数写法
 * */

const sha1 = require('sha1');
const moment = require('moment');

module.exports.parseData= function(obj) {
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

function sortAscending(items) {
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

  function toQueryString(items) {
    const qs = [];
    items.forEach((item) => {
      qs.push(`${item.name}=${item.value}`)
    });
    return qs.join('&');
  }

  function computeHashPost(content) {
    const hashBytes = sha1(content, { asBytes: true });
    const hashBuf = new Buffer(hashBytes);
    const hash = hashBuf.toString('base64');
    //const hash = encodeURIComponent(hashBuf.toString('base64'));
    return hash;
  }

  function computeHash(content) {
    const hashBytes = sha1(content, { asBytes: true });
    const hashBuf = new Buffer(hashBytes);
    //const hash = hashBuf.toString('base64');
    const hash = encodeURIComponent(hashBuf.toString('base64'));
    return hash;
  }

  function timestamp() {
    return moment.utc().format('YYYY-MM-DD HH:mm:ss');
  }
  
  module.exports.attachTimestamp = function (payload,queryItems,formItems) {
    const item = {
      name: 'timestamp',
      value: timestamp(),
    };
    if (payload === 'form') {
      formItems.push(item);
    } else {
      queryItems.push(item);
    }
  }

  module.exports.attachHash = function(publickey,payload,queryItems,formItems) {
    const clonedQueryItems = JSON.parse(JSON.stringify(queryItems));
    const orderedQueryItems = sortAscending(clonedQueryItems);
    //
    const clonedFormItems = JSON.parse(JSON.stringify(formItems));
    const orderedFormItems = sortAscending(clonedFormItems);
    //
    const originalParts = [
      toQueryString(orderedQueryItems),
      toQueryString(orderedFormItems),
      publickey,
    ];
    const originalContent = originalParts.filter(x => !!x).join('||');
    const hashContent = computeHash(originalContent);
    //
    const item = {
      name: 'hash',
      value: hashContent,
    };
    if (payload === 'form') {
      formItems.push(item);
    } else {
      queryItems.push(item);
    }
  }

  module.exports.attachHashPost = function(publickey,payload,queryItems,formItems) {
    const clonedQueryItems = JSON.parse(JSON.stringify(queryItems));
    const orderedQueryItems = sortAscending(clonedQueryItems);
    //
    const clonedFormItems = JSON.parse(JSON.stringify(formItems));
    const orderedFormItems = sortAscending(clonedFormItems);
    //
    const originalParts = [
      toQueryString(orderedQueryItems),
      toQueryString(orderedFormItems),
      publickey,
    ];
    const originalContent = originalParts.filter(x => !!x).join('||');
    const hashContent = computeHashPost(originalContent);
    //
    const item = {
      name: 'hash',
      value: hashContent,
    };
    if (payload === 'form') {
      formItems.push(item);
    } else {
      queryItems.push(item);
    }
  }

  module.exports.getQueryString = function(queryItems) {
    return toQueryString(queryItems);
  }
  
  
  module.exports.getFormData = function(formItems) {
    const data = {};
    formItems.forEach((item) => {
      data[item.name] = item.value;
    });
    return data;
  }