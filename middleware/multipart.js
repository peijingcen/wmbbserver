/*───────────────────────────────────────────────────────────────────────────*\
 │  Copyright (C) 2014 eBay Software Foundation                                │
 │                                                                             │
 │hh ,'""`.                                                                    │
 │  / _  _ \  Licensed under the Apache License, Version 2.0 (the "License");  │
 │  |(@)(@)|  you may not use this file except in compliance with the License. │
 │  )  __  (  You may obtain a copy of the License at                          │
 │ /,'))((`.\                                                                  │
 │(( ((  )) ))    http://www.apache.org/licenses/LICENSE-2.0                   │
 │ `\ `)(' /'                                                                  │
 │                                                                             │
 │   Unless required by applicable law or agreed to in writing, software       │
 │   distributed under the License is distributed on an "AS IS" BASIS,         │
 │   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.  │
 │   See the License for the specific language governing permissions and       │
 │   limitations under the License.                                            │
 \*───────────────────────────────────────────────────────────────────────────*/
'use strict';

var fs = require('fs'),
  path = require('path'),
  IncomingForm = require('formidable').IncomingForm;


/**
 * Filters requests for only those that are `multipart/form-data`
 * @param fn the handler to invoke
 * @returns {Function}
 */
function filter(fn) {
  return function multipart(req, res, next) {
    var contentType = req.headers['content-type'];
    if (typeof contentType === 'string' && ~contentType.indexOf('multipart/form-data')) {
      fn.apply(null, arguments);
      return;
    }
    next();
  };
}


/**
 * simple forEach that enumerates an object's properties
 * @param obj the object to enumerate
 * @param callback the callback to invoke, with the signature `callback(value, key, obj)`
 */
function forEachValue(obj, callback) {
  Object.keys(obj).forEach(function (item) {
    callback(obj[item], item, obj);
  });
}


/**
 * Cleanup handler factory
 * @param files the list of files to clean up
 * @returns {function(this:null)}
 */
function cleanify(files) {
  return forEachValue.bind(null, files, funlink);
}


/**
 * Removes the provided file from the filesystem
 * @param file a formidable File object
 */
function funlink(file) {
  var path = file.path;
  if (typeof path === 'string') {
    fs.unlink(path, function(err) {
      //
    });
  }
}


module.exports = function (config) {
  config = config || {};

  return filter(function (req, res, next) {
    var form = new IncomingForm(config);
    form.uploadDir = path.join(__dirname, '../dist/uploadtmp');

    form.parse(req, function (err, fields, files) {
      if (err) {
        next(err);
        return;
      }

      req.body = fields;
      req.files = files;
      res.once('finish', cleanify(files));
      next();
    });
  });
};